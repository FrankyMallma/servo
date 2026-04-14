package server

import (
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/99designs/gqlgen/graphql/handler"
	"github.com/99designs/gqlgen/graphql/handler/extension"
	"github.com/99designs/gqlgen/graphql/handler/transport"
	"github.com/99designs/gqlgen/graphql/playground"
	keycloak "github.com/JorgeSaicoski/keycloak-auth"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"

	"github.com/servotec/go-resources/pkg/nats"
	"github.com/servotec/inventory-crud-api/pkg/db"
	"github.com/servotec/inventory-crud-api/pkg/graph"
	"github.com/servotec/inventory-crud-api/pkg/graph/directives"
	resolver "github.com/servotec/inventory-crud-api/pkg/graph/resolvers"
	"github.com/servotec/inventory-crud-api/pkg/middlewares"
)

func graphqlHandler() gin.HandlerFunc {
	// NewExecutableSchema and Config are in the generated.go file
	// Resolver is in the resolver.go file
	return func(c *gin.Context) {
		core := middlewares.ForCoreService(c.Request.Context())
		//loaders := loaders.NewLoaders()
		r := graph.Config{Resolvers: &resolver.Resolver{
			DB: core.DB,
			Nc: core.Nc,
			//Loaders: loaders,
		}}

		r.Directives.HasRole = directives.AuthDirectiveHasRole
		r.Directives.HasAnyRole = directives.AuthDirectiveHasAnyRole
		srv := handler.New(graph.NewExecutableSchema(r))

		srv.AddTransport(transport.POST{})

		srv.AddTransport(transport.Websocket{
			KeepAlivePingInterval: 10 * time.Second,
			Upgrader: websocket.Upgrader{
				CheckOrigin: func(r *http.Request) bool {
					return true
				},
			},
			/* InitFunc: func(ctx context.Context, initPayload transport.InitPayload) (context.Context, error) {
				return webSocketInit(ctx, initPayload)
			}, */
		})

		var mb int64 = 1 << 20
		srv.AddTransport(transport.MultipartForm{
			MaxMemory:     10 * mb,
			MaxUploadSize: 40 * mb,
		})
		srv.Use(extension.Introspection{})

		srv.ServeHTTP(c.Writer, c.Request)
	}
}

func playgroundHandler() gin.HandlerFunc {
	h := playground.Handler("GraphQL", "/query")

	return func(c *gin.Context) {
		h.ServeHTTP(c.Writer, c.Request)
	}
}

func RunHttpServer(addr string, nc *nats.NatsClient, db *db.DBClient) error {
	r := gin.Default()
	/* r.Use(cors.New(cors.Config{
			AllowOrigins:     []string{"http://localhost:4200"},
			AllowMethods:     []string{"GET", "POST", "DELETE", "PUT", "PATCH"},
			AllowHeaders:     []string{"Origin"},
			ExposeHeaders:    []string{"Content-Length"},
			AllowCredentials: true,
			AllowOriginFunc: func(origin string) bool {
				// return origin == "http://localhost:4200"
	      return true
			},
		})) */
	corsSites := os.Getenv("CORS_SITES")
	allowOrigins := []string{"http://localhost:3000"} // Default

	if corsSites != "" {
		allowOrigins = strings.Split(corsSites, ",")
	}

	// Configure CORS
	config := cors.Config{
		AllowOrigins: allowOrigins,
		AllowMethods: []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders: []string{"Origin", "Content-Type", "Authorization"},
	}
	r.Use(cors.New(config))
	r.Use(middlewares.NewCoreServicesMiddleware(nc, db))

	// KEYCLOAK
	var kc_server_url = os.Getenv("KC_SERVER_URL")
	var kc_realm = os.Getenv("KC_REALM")
	keycloak_config := keycloak.Config{
		KeycloakURL:        kc_server_url,
		Realm:              kc_realm,
		SkipPaths:          []string{"/health", "/metrics"},
		RequiredClaims:     []string{"sub", "preferred_username"},
		KeyRefreshInterval: 1 * time.Hour,
		HTTPTimeout:        10 * time.Second,
	}
	keycloakMiddleware := keycloak.SimpleAuthMiddleware(keycloak_config)
	r.Use(middlewares.OptionalAuth(keycloakMiddleware))
	r.Use(middlewares.NewAuthMiddleware("inventory-web"))

	r.MaxMultipartMemory = 40 << 20
	r.Static("/tmp", "./tmp")
	r.Any("/query", graphqlHandler())
	r.Any("/subs", graphqlHandler())
	r.GET("/", playgroundHandler())
	return r.Run(addr)
}

package server

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"time"

	keycloak "github.com/JorgeSaicoski/keycloak-auth"
	"github.com/gin-gonic/gin"
	"github.com/servotec/go-resources/pkg/nats"
	"github.com/servotec/inventory-crud-api/pkg/db"
	"github.com/servotec/inventory-crud-api/pkg/middlewares"

	n "github.com/nats-io/nats.go"
)

type GraphQLNatsRequest struct {
	Query         string                 `json:"query"`
	Variables     map[string]interface{} `json:"variables,omitempty"`
	OperationName string                 `json:"operationName,omitempty"`
	Headers       map[string]string      `json:"headers,omitempty"`
}

// RunNatsServer sets up a NATS subscriber to handle GraphQL requests.
func RunNatsServer(nc *nats.NatsClient, db *db.DBClient) error {
	gin.SetMode(gin.ReleaseMode)

	coreServicesMiddleware := middlewares.NewCoreServicesMiddleware(nc, db)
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
	authMiddleware := middlewares.NewAuthMiddleware("inventory-web")
	finalGraphqlHandler := graphqlHandler()

	// The handler function for NATS messages
	natsGraphqlHandler := func(msg *n.Msg) {
		var natsReq GraphQLNatsRequest
		response := nats.NewStandardRequest(natsReq)

		if err := json.Unmarshal(msg.Data, &response); err != nil {
			// log.Printf("Error unmarshaling NATS GraphQL request: %v", err)
			// Respond with an error if the request format is invalid
			resp := nats.NewErrorResponse("invalid request format")
			respBytes, _ := json.Marshal(resp)
			_ = msg.Respond(respBytes)
			return
		}
		natsReq = response.Data

		w := httptest.NewRecorder()
		jsonBody, _ := json.Marshal(natsReq)
		req := httptest.NewRequest(http.MethodPost, "/query", strings.NewReader(string(jsonBody)))

		// 2. Set headers to mimic a real request, especially for auth.
		req.Header.Set("Content-Type", "application/json")
		if natsReq.Headers != nil {
			// This is how you pass the auth token from the NATS message to the AuthMiddleware
			if token, ok := natsReq.Headers["Authorization"]; ok {
				req.Header.Set("Authorization", token)
			}
		}

		c, _ := gin.CreateTestContext(w)
		c.Request = req

		coreServicesMiddleware(c)
		keycloakMiddleware(c)
		authMiddleware(c)

		if c.IsAborted() {
			_ = msg.Respond(w.Body.Bytes())
			return // Stop processing this message.
		}

		cleanPayload := map[string]interface{}{
			"query":     natsReq.Query,
			"variables": natsReq.Variables,
			// We intentionally OMIT the "headers" field.
		}

		cleanJsonBody, err := json.Marshal(cleanPayload)
		if err != nil {
			// log.Printf("[NATS Handler] ERROR: Failed to create clean JSON body: %v", err)
			// _ = msg.Respond([]byte(`{"errors":[{"message":"internal server error"}]}`))
			resp := nats.NewErrorResponse("internal server error on cleanJsonBody")
			respBytes, _ := json.Marshal(resp)
			_ = msg.Respond(respBytes)
			return
		}

		// Now, give the context's request this fresh, clean, and unread body.
		c.Request.Body = io.NopCloser(bytes.NewReader(cleanJsonBody))
		c.Request.ContentLength = int64(len(cleanJsonBody))

		finalGraphqlHandler(c)
		type GraphQLResponsePayload struct {
			Data   interface{}   `json:"data"`
			Errors []interface{} `json:"errors,omitempty"`
		}
		var decodedMessage GraphQLResponsePayload
		if err := json.Unmarshal(w.Body.Bytes(), &decodedMessage); err != nil {
			resp := nats.NewErrorResponse(err.Error())
			respBytes, _ := json.Marshal(resp)
			_ = msg.Respond(respBytes)
			return
		}

		if len(decodedMessage.Errors) > 0 {
			str := fmt.Sprintf("%v", decodedMessage.Errors[0])
			resp := nats.NewErrorResponse(str)
			respBytes, _ := json.Marshal(resp)
			_ = msg.Respond(respBytes)
			return
		}

		resp := nats.NewSuccessResponse(decodedMessage.Data)
		respBytes, _ := json.Marshal(resp)
		if err := msg.Respond(respBytes); err != nil {
			log.Printf("Error sending NATS response: %v", err)
		}
	}

	_, err := nc.Nc.QueueSubscribe("cruds.servotec", "graphql-workers", natsGraphqlHandler)
	if err != nil {
		return err
	}

	log.Println("NATS server listening for GraphQL requests on 'graphql.request'")

	return nil
}

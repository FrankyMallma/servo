package middlewares

import (
	"context"

	"github.com/gin-gonic/gin"
	"github.com/servotec/go-resources/pkg/nats"
	"github.com/servotec/inventory-crud-api/pkg/db"
)

type ctxKey string

const (
	servicesKey = ctxKey("core-service")
)

type CoreService struct {
	Nc *nats.NatsClient
	DB *db.DBClient
}

// The helper to retrieve the service from the context remains the same.
func ForCoreService(ctx context.Context) *CoreService {
	// The nil check is good practice in case the middleware was skipped.
	raw, _ := ctx.Value(servicesKey).(*CoreService)
	return raw
}

func NewCoreServicesMiddleware(nc *nats.NatsClient, db *db.DBClient) gin.HandlerFunc {
	// This returned function is the actual middleware handler.
	bc := &CoreService{
		Nc: nc,
		DB: db,
	}
	return func(c *gin.Context) {
		ctx := c.Request.Context()
		ctx = context.WithValue(ctx, servicesKey, bc)
		c.Request = c.Request.WithContext(ctx)

		c.Next()
	}
}

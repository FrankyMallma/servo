package middlewares

import (
	"context"

	"github.com/gin-gonic/gin"
	"github.com/servotec/go-resources/pkg/models"
	"github.com/servotec/go-resources/pkg/utils"

	keycloak "github.com/JorgeSaicoski/keycloak-auth"
)

type userCtxKey string

const (
	userKey = userCtxKey("user")
)

type AuthRequest struct {
	AccessToken string `json:"access_token"`
}

func ForAuthContext(ctx context.Context) *models.User {
	raw, m := ctx.Value(userKey).(models.User)
	if !m {
		return nil
	}
	return &raw
}

func OptionalAuth(kcMiddleware gin.HandlerFunc) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.Next()
			return
		}
		kcMiddleware(c)
	}
}

func NewAuthMiddleware(clientName string) gin.HandlerFunc {
	return func(c *gin.Context) {
		user := models.User{
			Roles: []string{"Guest"},
		}

		if claims, exists := keycloak.GetClaims(c); exists {
			user.Roles = utils.KeyloakExtractRoles(claims, clientName)
		}
		if userUUID, exists := keycloak.GetUserID(c); exists {
			user.Uuid = userUUID
		}
		if username, exists := keycloak.GetUsername(c); exists {
			user.Name = username
		}
		if email, exists := keycloak.GetUserEmail(c); exists {
			user.Email = email
		}
		ctx := c.Request.Context()
		ctx = context.WithValue(ctx, userKey, user)
		c.Request = c.Request.WithContext(ctx)
		c.Next()
	}
}

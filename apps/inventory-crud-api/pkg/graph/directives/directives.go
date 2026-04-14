package directives

import (
	"context"

	"github.com/99designs/gqlgen/graphql"
	"github.com/servotec/go-resources/pkg/models"
	"github.com/servotec/inventory-crud-api/pkg/graph/model"
	"github.com/servotec/inventory-crud-api/pkg/middlewares"
	"github.com/vektah/gqlparser/v2/gqlerror"
)

func AuthDirectiveHasRole(ctx context.Context,
	obj any,
	next graphql.Resolver,
	role model.Role) (res any, err error) {
	user := middlewares.ForAuthContext(ctx)

	if !hasRole(user, role.String()) {
		return nil, &gqlerror.Error{
			Message: "permission denied",
		}
	}

	return next(ctx)
}

func AuthDirectiveHasAnyRole(ctx context.Context,
	obj any,
	next graphql.Resolver,
	roles []model.Role) (res any, err error) {
	user := middlewares.ForAuthContext(ctx)

	if !hasAnyRole(user, roles) {
		return nil, &gqlerror.Error{
			Message: "permission denied",
		}
	}

	return next(ctx)
}

// Helper function to check if the user has the required role (case-insensitive)
func hasRole(user *models.User, role string) bool {
	if role == "Guest" {
		return true
	}
	result := false
	if user != nil {
		for _, r := range user.Roles {
			result = result || r == role
		}
	}

	return result
}

func hasAnyRole(user *models.User, roles []model.Role) bool {
	result := false
	if user != nil {
		for _, ru := range user.Roles {
			for _, r := range roles {
				result = result || ru == r.String()
			}
		}
	}

	return result
}

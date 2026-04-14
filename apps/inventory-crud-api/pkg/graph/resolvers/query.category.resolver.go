package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/models"
)

// Categories is the resolver for the categories field.
func (r *queryResolver) Categories(ctx context.Context) ([]*models.Category, error) {
	return r.DB.CategoriesRepo.GetCategories()
}

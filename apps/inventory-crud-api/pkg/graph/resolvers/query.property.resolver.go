package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/graph/model"
	"github.com/servotec/inventory-crud-api/pkg/models"
)

// // Properties is the resolver for the properties field.
// func (r *queryResolver) Properties(ctx context.Context, productID *string) ([]*models.Property, error) {
// 	return r.DB.PropertiesRepo.GetProperties(productID)
// }

// Properties is the resolver for the properties field.
func (r *queryResolver) Properties(ctx context.Context, filters *model.PropertyFilters) ([]*models.Property, error) {
	return r.DB.PropertiesRepo.GetProperties(filters)
}

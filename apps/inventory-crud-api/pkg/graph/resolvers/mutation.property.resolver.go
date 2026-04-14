package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/graph/model"
	"github.com/servotec/inventory-crud-api/pkg/models"
)

// CreateProperty is the resolver for the create_property field.
func (r *mutationResolver) CreateProperty(ctx context.Context, input model.NewProperty) (*models.Property, error) {
	_property := models.Property{
		Name: input.Name,
		Type: input.Type,
	}
	return r.DB.PropertiesRepo.CreateProperty(&_property)
}

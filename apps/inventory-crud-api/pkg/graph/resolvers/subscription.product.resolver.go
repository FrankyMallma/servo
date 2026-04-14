package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/models"
)

// CreateProduct is the resolver for the create_product field.
func (r *subscriptionResolver) CreateProduct(ctx context.Context) (<-chan *models.Product, error) {
	return r.DB.ProductsRepo.SubDeleteProduct(ctx)
}

// UpdateProduct is the resolver for the update_product field.
func (r *subscriptionResolver) UpdateProduct(ctx context.Context) (<-chan *models.Product, error) {
	return r.DB.ProductsRepo.SubUpdateProduct(ctx)
}

// DeleteProduct is the resolver for the delete_product field.
func (r *subscriptionResolver) DeleteProduct(ctx context.Context) (<-chan *models.Product, error) {
	return r.DB.ProductsRepo.SubDeleteProduct(ctx)
}

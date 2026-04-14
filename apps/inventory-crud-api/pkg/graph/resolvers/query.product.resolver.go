package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/graph/model"
	"github.com/servotec/inventory-crud-api/pkg/models"
)

// ProductsConnection is the resolver for the products_connection field.
func (r *queryResolver) ProductsConnection(ctx context.Context, filters *model.ProductFilters, all *bool, first *int, after *int) (*model.ProductsConnection, error) {
	return r.DB.ProductsRepo.GetProductsConnection(filters, all, first, after)
}

// Product is the resolver for the product field.
func (r *queryResolver) Product(ctx context.Context, productID string) (*models.Product, error) {
	return r.DB.ProductsRepo.GetProduct(productID)
}

// ProductProperties is the resolver for the product_properties field.
func (r *queryResolver) ProductProperties(ctx context.Context, productID string) ([]*models.ProductProperty, error) {
	return r.DB.ProductsRepo.GetProductProperties(productID)
}

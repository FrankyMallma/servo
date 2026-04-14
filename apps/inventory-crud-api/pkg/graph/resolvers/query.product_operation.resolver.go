package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/graph/model"
)

// ProductOperationsConnection is the resolver for the product_operations_connection field.
func (r *queryResolver) ProductOperationsConnection(ctx context.Context, filters *model.ProductOperationFilters, all *bool, first *int, after *int) (*model.ProductOperationsConnection, error) {
	return r.DB.ProductsOperationRepo.GetOperationsConnection(filters, all, first, after)
}

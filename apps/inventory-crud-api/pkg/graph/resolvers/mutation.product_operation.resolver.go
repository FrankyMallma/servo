package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/models"
)

// DeleteProductOperation is the resolver for the delete_product_operation field.
func (r *mutationResolver) DeleteProductOperation(ctx context.Context, id string) (*models.ProductOperation, error) {
	product_operation, err := r.DB.ProductsOperationRepo.GetProductOperation(id)
	if err != nil {
		return nil, err
	}

	return r.DB.ProductsOperationRepo.DeleteProductOperation(product_operation)
}

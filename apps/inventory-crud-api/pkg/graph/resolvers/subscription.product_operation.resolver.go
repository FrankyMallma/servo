package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/models"
)

// DeleteProductOperation is the resolver for the delete_product_operation field.
func (r *subscriptionResolver) DeleteProductOperation(ctx context.Context) (<-chan *models.ProductOperation, error) {
	return r.DB.ProductsOperationRepo.SubDeleteProductOperation(ctx)
}

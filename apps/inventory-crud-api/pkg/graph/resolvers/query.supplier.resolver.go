package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/graph/model"
	"github.com/servotec/inventory-crud-api/pkg/models"
)

// SupplierConnection is the resolver for the supplier_connection field.
func (r *queryResolver) SupplierConnection(ctx context.Context, filters *model.SupplierFilters, all *bool, first *int, after *int) (*model.SuppliersConnection, error) {
	return r.DB.SuppliersRepo.GetSuppliersConnection(filters, all, first, after)
}

// Supplier is the resolver for the supplier field.
func (r *queryResolver) Supplier(ctx context.Context, id string) (*models.Supplier, error) {
	return r.DB.SuppliersRepo.GetSupplier(id)
}

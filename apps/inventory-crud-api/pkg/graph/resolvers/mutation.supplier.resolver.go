package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/graph/model"
	"github.com/servotec/inventory-crud-api/pkg/models"
)

// CreateSupplier is the resolver for the create_supplier field.
func (r *mutationResolver) CreateSupplier(ctx context.Context, input model.NewSupplier) (*models.Supplier, error) {
	_supplier := models.Supplier{
		CompanyName: input.CompanyName,
		Contact:     input.Contact,
	}

	return r.DB.SuppliersRepo.CreateSupplier(&_supplier)
}

// DeleteSupplier is the resolver for the delete_supplier field.
func (r *mutationResolver) DeleteSupplier(ctx context.Context, id string) (*models.Supplier, error) {
	supply, err := r.DB.SuppliersRepo.GetSupplier(id)
	if err != nil {
		return nil, err
	}

	return r.DB.SuppliersRepo.DeleteSupplier(supply)
}

// UpdateSupplier is the resolver for the update_supplier field.
func (r *mutationResolver) UpdateSupplier(ctx context.Context, id string, input model.UpdateSupplier) (*models.Supplier, error) {
	supplier, err := r.DB.SuppliersRepo.GetSupplier(id)
	if err != nil {
		return nil, err
	}

	if input.CompanyName != nil {
		supplier.CompanyName = *input.CompanyName
	}
	if input.Contact != nil {
		supplier.Contact = *input.Contact
	}

	return r.DB.SuppliersRepo.UpdateSupplier(supplier)
}

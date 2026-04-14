package resolver

import (
	"context"
	"fmt"
	"strconv"
	"strings"

	"github.com/servotec/inventory-crud-api/pkg/graph/model"
	"github.com/servotec/inventory-crud-api/pkg/models"
)

// CreateProduct is the resolver for the create_product field.
func (r *mutationResolver) CreateProduct(ctx context.Context, input model.NewProduct) (*models.Product, error) {

	category, err := r.DB.CategoriesRepo.GetCategory(input.CategoryID)
	if err != nil {
		return nil, fmt.Errorf("la categoría no es válida o no existe: %w", err)
	}

	supplier, err := r.DB.SuppliersRepo.GetSupplier(input.SupplierID) // O GetSupplier según como se llame en tu repo
	if err != nil {
		return nil, fmt.Errorf("el proveedor no es válido o no existe: %w", err)
	}

	_product := models.Product{
		Sku:         input.Sku,
		Name:        input.Name,
		Description: input.Description,
		Slug:        generateSlug(input.Name),
		SupplierID:  supplier.ID,
	}

	createdProduct, err := r.DB.ProductsRepo.CreateProduct(&_product)
	if err != nil {
		return nil, fmt.Errorf("error al crear el producto: %w", err)
	}

	_categoryProduct := models.CategoryProduct{
		ProductID:  createdProduct.ID,
		CategoryID: category.ID,
	}

	err = r.DB.CategoriesRepo.CreateCategoryProduct(&_categoryProduct)
	if err != nil {
		return nil, fmt.Errorf("error al vincular producto con categoría: %w", err)
	}

	fullProduct, err := r.DB.ProductsRepo.GetProduct(strconv.FormatUint(uint64(createdProduct.ID), 10))
	if err != nil {
		return nil, fmt.Errorf("error al recargar producto: %w", err)
	}

	return fullProduct, nil
}

// DeleteProduct is the resolver for the delete_product field.
func (r *mutationResolver) DeleteProduct(ctx context.Context, id string) (*models.Product, error) {
	product, err := r.DB.ProductsRepo.GetProduct(id)
	if err != nil {
		return nil, err
	}

	return r.DB.ProductsRepo.DeleteProduct(product)
}

// UpdateProduct is the resolver for the update_product field.
func (r *mutationResolver) UpdateProduct(ctx context.Context, id string, input model.UpdateProduct) (*models.Product, error) {
	product, err := r.DB.ProductsRepo.GetProduct(id)
	if err != nil {
		return nil, err
	}

	if input.Sku != nil {
		product.Sku = *input.Sku
	}
	if input.Name != nil {
		product.Name = *input.Name
	}
	if input.Description != nil {
		product.Description = *input.Description
	}

	if input.CategoryID != nil {

		category, err := r.DB.CategoriesRepo.GetCategory(*input.CategoryID)
		if err != nil {
			return nil, fmt.Errorf("la nueva categoría no es válida: %w", err)
		}

		err = r.DB.CategoriesRepo.UpdateCategoryProduct(product.ID, category.ID)
		if err != nil {
			return nil, fmt.Errorf("error al actualizar la relación de categoría: %w", err)
		}
	}

	if input.SupplierID != nil {

		supplier, err := r.DB.SuppliersRepo.GetSupplier(*input.SupplierID)
		if err != nil {
			return nil, fmt.Errorf("la nueva proveedor no es válido: %w", err)
		}

		product.SupplierID = supplier.ID
	}

	_, err = r.DB.ProductsRepo.UpdateProduct(product)
	if err != nil {
		return nil, err
	}

	fullProduct, err := r.DB.ProductsRepo.GetProduct(id)
	if err != nil {
		return nil, err
	}

	return fullProduct, nil
}

// CreateProductProperty is the resolver for the create_product_property field.
func (r *mutationResolver) CreateProductProperty(ctx context.Context, input model.NewProductProperty) (*models.Product, error) {
	product, err := r.DB.ProductsRepo.GetProduct(input.ProductID)
	if err != nil {
		return nil, err
	}
	property, err := r.DB.PropertiesRepo.GetProperty(input.PropertyID)
	if err != nil {
		return nil, err
	}
	productProperty := models.ProductProperty{
		ProductID:  product.ID,
		PropertyID: property.ID,
		Value:      *input.Value,
	}

	return r.DB.ProductsRepo.CreateProductProperty(&productProperty)
}

// UpdateProductProperty is the resolver for the update_product_property field.
func (r *mutationResolver) UpdateProductProperty(ctx context.Context, id string, input model.UpdateProductProperty) (*models.Product, error) {
	productProperty, err := r.DB.ProductsRepo.GetProductProperty(id)
	if err != nil {
		return nil, err
	}

	if input.Value != nil {
		productProperty.Value = *input.Value
	}
	if input.ProductID != nil {
		parsedProductID, err := strconv.ParseUint(*input.ProductID, 10, 64)
		if err != nil {
			return nil, err
		}
		productProperty.ProductID = uint(parsedProductID)
	}
	if input.PropertyID != nil {
		parsedPropertyID, err := strconv.ParseUint(*input.PropertyID, 10, 64)
		if err != nil {
			return nil, err
		}
		productProperty.PropertyID = uint(parsedPropertyID)
	}

	return r.DB.ProductsRepo.UpdateProductProperty(productProperty)
}

// DeleteProductProperty is the resolver for the delete_product_property field.
func (r *mutationResolver) DeleteProductProperty(ctx context.Context, id string) (*models.Product, error) {
	productProperty, err := r.DB.ProductsRepo.GetProductProperty(id)
	if err != nil {
		return nil, fmt.Errorf("propiedad no encontrada: %w", err)
	}

	// 2. Pasar el objeto al repositorio para su eliminación
	return r.DB.ProductsRepo.DeleteProductProperty(productProperty)
}

func generateSlug(name string) string {
	slug := strings.ToLower(name)
	slug = strings.ReplaceAll(slug, " ", "-")
	return slug
}

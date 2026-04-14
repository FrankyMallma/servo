package db

import (
	"context"
	"strconv"
	"strings"

	"github.com/servotec/inventory-crud-api/pkg/graph/model"
	"github.com/servotec/inventory-crud-api/pkg/models"
	"github.com/servotec/inventory-crud-api/pkg/utils"
	"gorm.io/gorm"
)

type ProductsRepo struct {
	DB                    *gorm.DB
	CreateProductObserver map[string]chan *models.Product
	UpdateProductObserver map[string]chan *models.Product
	DeleteProductObserver map[string]chan *models.Product
}

func (m *ProductsRepo) GetProductsConnection(
	filters *model.ProductFilters,
	all *bool,
	first *int,
	after *int) (*model.ProductsConnection, error) {

	var products []*models.Product
	var totalCount int64
	var firstValue int = 45
	var cursorID uint64 = 0

	if first != nil {
		firstValue = *first
	}

	query := m.DB.Model(&models.Product{}).
		Preload("Category.Category").
		Preload("Properties.Property").
		Preload("Operations").
		Preload("Operations.FromLocation.Parent").
		Preload("Operations.ToLocation.Parent").
		Preload("Supplier")

	if filters != nil && filters.Search != nil && *filters.Search != "" {
		search := "%" + strings.TrimSpace(*filters.Search) + "%"
		query = query.Where("sku ILIKE ? OR name ILIKE ? OR description ILIKE ?", search, search, search)
	}

	if filters != nil && filters.Category != nil && filters.Category.ID != "" {

		query = query.Joins("JOIN category_products ON category_products.product_id = products.id").
			Where("category_products.category_id = ?", filters.Category.ID)
	}

	if err := query.Count(&totalCount).Error; err != nil {
		return nil, err
	}

	if totalCount == 0 {
		return &model.ProductsConnection{
			TotalCount: 0,
			Edges:      []*model.ProductsEdge{},
			PageInfo: &model.NewPageInfo{
				HasNextPage: false,
			},
		}, nil
	}

	if all != nil && *all == true {
		if err := query.Order("id ASC").Find(&products).Error; err != nil {
			return nil, err
		}

		edges := make([]*model.ProductsEdge, 0, len(products))
		for _, p := range products {
			edges = append(edges, &model.ProductsEdge{
				Cursor: int(p.ID),
				Node:   p,
			})
		}

		return &model.ProductsConnection{
			TotalCount: int(totalCount),
			Edges:      edges,
			PageInfo: &model.NewPageInfo{
				StartCursor: int(products[0].ID),
				EndCursor:   int(products[len(products)-1].ID),
				HasNextPage: false,
			},
		}, nil
	}

	if after != nil {
		cursorID = uint64(*after)
		query = query.Where("products.id > ?", cursorID)
	}

	if err := query.Order("id ASC").Limit(firstValue + 1).Find(&products).Error; err != nil {
		return nil, err
	}

	hasNextPage := false
	if len(products) > firstValue {
		hasNextPage = true
		products = products[:firstValue]
	}

	edges := make([]*model.ProductsEdge, 0, len(products))
	for _, p := range products {
		edges = append(edges, &model.ProductsEdge{
			Cursor: int(p.ID),
			Node:   p,
		})
	}

	var startCursor, endCursor int
	if len(products) > 0 {
		startCursor = int(products[0].ID)
		endCursor = int(products[len(products)-1].ID)
	}

	return &model.ProductsConnection{
		TotalCount: int(totalCount),
		Edges:      edges,
		PageInfo: &model.NewPageInfo{
			StartCursor: startCursor,
			EndCursor:   endCursor,
			HasNextPage: hasNextPage,
		},
	}, nil
}

func (m *ProductsRepo) GetProduct(id string) (*models.Product, error) {
	var product models.Product

	query := m.DB.Model(models.Product{}).
		Preload("Category.Category").
		Preload("Properties.Property").
		Preload("Operations").
		Preload("Operations.FromLocation.Parent").
		Preload("Operations.ToLocation.Parent").
		Preload("Supplier").
		Where("id = ?", id).
		First(&product)
	if err := query.Error; err != nil {
		return nil, err
	}

	return &product, nil
}

func (m *ProductsRepo) GetProductProperties(productID string) ([]*models.ProductProperty, error) {
	var properties []*models.ProductProperty

	err := m.DB.Model(&models.ProductProperty{}).
		Preload("Property").
		Where("product_id = ?", productID).
		Find(&properties).Error

	if err != nil {
		return nil, err
	}

	return properties, nil
}

func (m *ProductsRepo) CreateProduct(product *models.Product) (*models.Product, error) {
	query := m.DB.Create(&product)
	if err := query.Error; err != nil {
		return nil, err
	}

	for _, observer := range m.CreateProductObserver {
		observer <- product
	}

	return product, nil
}

func (m *ProductsRepo) UpdateProduct(product *models.Product) (*models.Product, error) {
	query := m.DB.Model(&models.Product{}).
		Where("id = ?", product.ID).
		Updates(product)

	if err := query.Error; err != nil {
		return nil, err
	}

	for _, observer := range m.UpdateProductObserver {
		observer <- product
	}

	return product, nil
}

func (m *ProductsRepo) DeleteProduct(product *models.Product) (*models.Product, error) {
	query := m.DB.Unscoped().
		Delete(&product)

	if err := query.Error; err != nil {
		return nil, err
	}

	for _, observer := range m.DeleteProductObserver {
		observer <- product
	}

	return product, nil
}

func (m *ProductsRepo) CreateProductProperty(productProperty *models.ProductProperty) (*models.Product, error) {
	query := m.DB.Create(&productProperty)
	if err := query.Error; err != nil {
		return nil, err
	}

	product := &models.Product{}

	product.ID = productProperty.ProductID

	//return product, nil
	return m.GetProduct(strconv.FormatUint(uint64(productProperty.ProductID), 10))
}

func (m *ProductsRepo) UpdateProductProperty(productProperty *models.ProductProperty) (*models.Product, error) {
	query := m.DB.Model(&models.ProductProperty{}).
		Where("id = ?", productProperty.ID).
		Updates(productProperty)
	if err := query.Error; err != nil {
		return nil, err
	}

	product := &models.Product{}

	product.ID = productProperty.ProductID

	//return product, nil
	return m.GetProduct(strconv.FormatUint(uint64(productProperty.ProductID), 10))

}

func (m *ProductsRepo) DeleteProductProperty(productProperty *models.ProductProperty) (*models.Product, error) {

	query := m.DB.Delete(&productProperty)

	if err := query.Error; err != nil {
		return nil, err
	}
	//return m.GetProduct(strconv.FormatUint(uint64(productProperty.ProductID), 10))
	product := &models.Product{}

	product.ID = productProperty.ProductID

	return product, nil
}

func (m *ProductsRepo) GetProductProperty(productPropertyID string) (*models.ProductProperty, error) {
	var productProperty *models.ProductProperty

	query := m.DB.Model(&productProperty)
	// Preload("Product").
	// Preload("Property")

	query.Where("id = ?", productPropertyID)

	query = query.First(&productProperty)

	if err := query.Error; err != nil {
		return nil, err
	}

	return productProperty, nil
}

func (m *ProductsRepo) SubCreateProduct(ctx context.Context) (<-chan *models.Product, error) {
	id := utils.RandString(8)
	ch := make(chan *models.Product)

	go func() {
		<-ctx.Done()
		delete(m.CreateProductObserver, id)
	}()
	m.CreateProductObserver[id] = ch

	return ch, nil
}

func (m *ProductsRepo) SubUpdateProduct(ctx context.Context) (<-chan *models.Product, error) {

	id := utils.RandString(8)
	ch := make(chan *models.Product)

	go func() {
		<-ctx.Done()
		delete(m.UpdateProductObserver, id)
	}()
	m.UpdateProductObserver[id] = ch

	return ch, nil
}

func (m *ProductsRepo) SubDeleteProduct(ctx context.Context) (<-chan *models.Product, error) {
	id := utils.RandString(8)
	ch := make(chan *models.Product)

	go func() {
		<-ctx.Done()
		delete(m.DeleteProductObserver, id)
	}()
	m.DeleteProductObserver[id] = ch

	return ch, nil
}

package db

import (
	"context"
	"strings"

	"github.com/servotec/inventory-crud-api/pkg/graph/model"
	"github.com/servotec/inventory-crud-api/pkg/models"
	"github.com/servotec/inventory-crud-api/pkg/utils"
	"gorm.io/gorm"
)

type SuppliersRepo struct {
	DB                     *gorm.DB
	CreateSupplierObserver map[string]chan *models.Supplier
	UpdateSupplierObserver map[string]chan *models.Supplier
	DeleteSupplierObserver map[string]chan *models.Supplier
}

func (m *SuppliersRepo) GetSuppliersConnection(
	filters *model.SupplierFilters,
	all *bool,
	first *int,
	after *int) (*model.SuppliersConnection, error) {

	var suppliers []*models.Supplier
	var totalCount int64
	var firstValue int = 45
	var cursorID uint64 = 0

	if first != nil {
		firstValue = *first
	}

	query := m.DB.Model(&models.Supplier{})

	if filters != nil && filters.SearchNameOrRuc != "" {
		search := strings.TrimSpace(filters.SearchNameOrRuc)
		query = query.Where("company_name ILIKE ? OR contact ILIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if err := query.Count(&totalCount).Error; err != nil {
		return nil, err
	}

	if totalCount == 0 {
		return &model.SuppliersConnection{
			TotalCount: 0,
			Edges:      []*model.SuppliersEdge{},
			PageInfo: &model.NewPageInfo{
				HasNextPage: false,
				StartCursor: 0,
				EndCursor:   0,
			},
		}, nil
	}

	if all != nil && *all == true {
		if err := query.Order("id ASC").Find(&suppliers).Error; err != nil {
			return nil, err
		}

		edges := make([]*model.SuppliersEdge, 0, len(suppliers))
		for _, s := range suppliers {
			edges = append(edges, &model.SuppliersEdge{
				Cursor: int(s.ID),
				Node:   s,
			})
		}

		return &model.SuppliersConnection{
			TotalCount: int(totalCount),
			Edges:      edges,
			PageInfo: &model.NewPageInfo{
				StartCursor: int(suppliers[0].ID),
				EndCursor:   int(suppliers[len(suppliers)-1].ID),
				HasNextPage: false,
			},
		}, nil
	}

	if after != nil {
		cursorID = uint64(*after)
		query = query.Where("id > ?", cursorID)
	}

	if err := query.Order("id ASC").Limit(firstValue + 1).Find(&suppliers).Error; err != nil {
		return nil, err
	}

	hasNextPage := false
	if len(suppliers) > firstValue {
		hasNextPage = true
		suppliers = suppliers[:firstValue]
	}

	edges := make([]*model.SuppliersEdge, 0, len(suppliers))
	for _, s := range suppliers {
		edges = append(edges, &model.SuppliersEdge{
			Cursor: int(s.ID),
			Node:   s,
		})
	}

	var startCursor, endCursor int
	if len(suppliers) > 0 {
		startCursor = int(suppliers[0].ID)
		endCursor = int(suppliers[len(suppliers)-1].ID)
	}

	return &model.SuppliersConnection{
		TotalCount: int(totalCount),
		Edges:      edges,
		PageInfo: &model.NewPageInfo{
			StartCursor: startCursor,
			EndCursor:   endCursor,
			HasNextPage: hasNextPage,
		},
	}, nil
}

func (m *SuppliersRepo) GetSupplier(id string) (*models.Supplier, error) {
	var supplier models.Supplier

	query := m.DB.Model(models.Supplier{}).
		Where("id = ?", id).
		First(&supplier)
	if err := query.Error; err != nil {
		return nil, err
	}

	return &supplier, nil
}

func (m *SuppliersRepo) CreateSupplier(supplier *models.Supplier) (*models.Supplier, error) {

	query := m.DB.Create(&supplier)
	if err := query.Error; err != nil {
		return nil, err
	}

	for _, observer := range m.CreateSupplierObserver {
		observer <- supplier
	}

	return supplier, nil
}

func (m *SuppliersRepo) UpdateSupplier(supplier *models.Supplier) (*models.Supplier, error) {
	query := m.DB.Model(&models.Supplier{}).
		Where("id = ?", supplier.ID).
		Updates(supplier)

	if err := query.Error; err != nil {
		return nil, err
	}

	for _, observer := range m.UpdateSupplierObserver {
		observer <- supplier
	}

	return supplier, nil
}

func (m *SuppliersRepo) DeleteSupplier(supplier *models.Supplier) (*models.Supplier, error) {
	query := m.DB.Unscoped().
		Delete(&supplier)

	if err := query.Error; err != nil {
		return nil, err
	}

	for _, observer := range m.DeleteSupplierObserver {
		observer <- supplier
	}

	return supplier, nil
}

func (m *SuppliersRepo) SubCreateSupplier(ctx context.Context) (<-chan *models.Supplier, error) {
	id := utils.RandString(8)
	ch := make(chan *models.Supplier)

	go func() {
		<-ctx.Done()
		delete(m.CreateSupplierObserver, id)
	}()
	m.CreateSupplierObserver[id] = ch

	return ch, nil
}

func (m *SuppliersRepo) SubUpdateSupplier(ctx context.Context) (<-chan *models.Supplier, error) {

	id := utils.RandString(8)
	ch := make(chan *models.Supplier)

	go func() {
		<-ctx.Done()
		delete(m.UpdateSupplierObserver, id)
	}()
	m.UpdateSupplierObserver[id] = ch

	return ch, nil
}

func (m *SuppliersRepo) SubDeleteSupplier(ctx context.Context) (<-chan *models.Supplier, error) {
	id := utils.RandString(8)
	ch := make(chan *models.Supplier)

	go func() {
		<-ctx.Done()
		delete(m.DeleteSupplierObserver, id)
	}()
	m.DeleteSupplierObserver[id] = ch

	return ch, nil
}

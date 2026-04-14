package db

import (
	"context"
	"time"

	"github.com/servotec/inventory-crud-api/pkg/graph/model"
	"github.com/servotec/inventory-crud-api/pkg/models"
	"github.com/servotec/inventory-crud-api/pkg/utils"
	"gorm.io/gorm"
)

type ProductsOperationRepo struct {
	DB                             *gorm.DB
	DeleteProductOperationObserver map[string]chan *models.ProductOperation
}

func (m *ProductsOperationRepo) GetOperationsConnection(
	filters *model.ProductOperationFilters,
	all *bool,
	first *int,
	after *int) (*model.ProductOperationsConnection, error) {

	var operations []*models.ProductOperation
	var totalCount int64
	var firstValue int = 45
	var cursorID uint64 = 0

	if first != nil {
		firstValue = *first
	}

	query := m.DB.Model(&models.ProductOperation{}).
		Preload("Product.Supplier").
		Preload("FromLocation.Parent").
		Preload("ToLocation.Parent").
		Preload("Product")

	if filters != nil {

		if filters.Location != nil {
			if filters.Location.ID != nil && *filters.Location.ID != "" {
				var locations []string
				m.DB.Model(&models.Location{}).Raw(`
WITH RECURSIVE warehouse_hierarchy AS (
    SELECT id, name, parent_id, 0 AS level
    FROM locations
    WHERE id = ?

    UNION ALL

    SELECT child.id, child.name, child.parent_id, parent.level + 1
    FROM locations child
    JOIN warehouse_hierarchy parent ON child.parent_id = parent.id
)
SELECT name FROM warehouse_hierarchy
ORDER BY
    CASE WHEN level = 0 THEN id ELSE parent_id END,
    level,
    name;`, *filters.Location.ID).Scan(&locations)
				for _, l := range locations {
					println(l)
				}

				query = query.
					Where("product_operations.to IN ?", locations).
					Or("product_operations.from IN ?", locations)
			}
		}

		if filters.Product != nil {

			if filters.Product.ID != "0" {
				query = query.
					Where("product_operations.product_id = ?", filters.Product.ID)
			}
		}

		if filters.RangeDate != nil {
			if filters.RangeDate.From != "" && filters.RangeDate.To != "" {
				if filters.RangeDate.From == filters.RangeDate.To {
					layout := "01/02/2006"
					date, err := time.Parse(layout, filters.RangeDate.From)
					if err == nil {
						query = query.
							Where("product_operations.operation_date >= ?",
								date.Add(5*time.Hour).Format(time.RFC3339)).
							Where("product_operations.operation_date < ?",
								date.Add(29*time.Hour).Format(time.RFC3339))
					}
				}
				layout := "01/02/2006"
				from, err_from := time.Parse(layout, filters.RangeDate.From)
				to, err_to := time.Parse(layout, filters.RangeDate.To)

				if err_from == nil && err_to == nil {
					if to.After(from) {
						query = query.
							Where("product_operations.operation_date >= ?",
								from.Add(5*time.Hour).Format(time.RFC3339)).
							Where("product_operations.operation_date < ?",
								to.Add(29*time.Hour).Format(time.RFC3339))
					}
				}
			}
		}
	}

	if err := query.Count(&totalCount).Error; err != nil {
		return nil, err
	}

	if totalCount == 0 {
		return &model.ProductOperationsConnection{
			TotalCount: 0,
			Edges:      []*model.ProductOperationsEdge{},
			PageInfo: &model.NewPageInfo{
				HasNextPage: false,
			},
		}, nil
	}

	if all != nil && *all == true {
		if err := query.Order("id DESC").Find(&operations).Error; err != nil {
			return nil, err
		}

		edges := make([]*model.ProductOperationsEdge, 0, len(operations))
		for _, op := range operations {
			edges = append(edges, &model.ProductOperationsEdge{
				Cursor: int(op.ID),
				Node:   op,
			})
		}

		return &model.ProductOperationsConnection{
			TotalCount: int(totalCount),
			Edges:      edges,
			PageInfo: &model.NewPageInfo{
				StartCursor: int(operations[0].ID),
				EndCursor:   int(operations[len(operations)-1].ID),
				HasNextPage: false,
			},
		}, nil
	}

	if after != nil {
		cursorID = uint64(*after)
		query = query.Where("product_operations.id < ?", cursorID)
	}

	if err := query.Order("id DESC").Limit(firstValue + 1).Find(&operations).Error; err != nil {
		return nil, err
	}

	hasNextPage := false
	if len(operations) > firstValue {
		hasNextPage = true
		operations = operations[:firstValue]
	}

	edges := make([]*model.ProductOperationsEdge, 0, len(operations))
	for _, op := range operations {
		edges = append(edges, &model.ProductOperationsEdge{
			Cursor: int(op.ID),
			Node:   op,
		})
	}

	var startCursor, endCursor int
	if len(operations) > 0 {
		startCursor = int(operations[0].ID)
		endCursor = int(operations[len(operations)-1].ID)
	}

	return &model.ProductOperationsConnection{
		TotalCount: int(totalCount),
		Edges:      edges,
		PageInfo: &model.NewPageInfo{
			StartCursor: startCursor,
			EndCursor:   endCursor,
			HasNextPage: hasNextPage,
		},
	}, nil
}

func (m *ProductsOperationRepo) GetOperations(
	filters *model.ProductOperationFilters) ([]*models.ProductOperation, error) {
	var operations []*models.ProductOperation

	query := m.DB.Model(&models.ProductOperation{}).
		Preload("Product.Supplier").
		Preload("FromLocation.Parent").
		Preload("ToLocation.Parent").
		Preload("Product")

	if filters != nil {

		if filters.Location != nil {

			if filters.Location.ID != nil && *filters.Location.ID != "" {
				var locations []string
				m.DB.Model(&models.Location{}).Raw(`
WITH RECURSIVE warehouse_hierarchy AS (
    SELECT id, name, parent_id, 0 AS level
    FROM locations
    WHERE id = ?

    UNION ALL

    SELECT child.id, child.name, child.parent_id, parent.level + 1
    FROM locations child
    JOIN warehouse_hierarchy parent ON child.parent_id = parent.id
)
SELECT name FROM warehouse_hierarchy
ORDER BY
    CASE WHEN level = 0 THEN id ELSE parent_id END,
    level,
    name;`, *filters.Location.ID).Scan(&locations)

				query = query.
					Where("product_operations.to IN ?", locations)
			}
		}

		if filters.RangeDate != nil {
			if filters.RangeDate.From != "" && filters.RangeDate.To != "" {
				if filters.RangeDate.From == filters.RangeDate.To {
					layout := "01/02/2006"
					date, err := time.Parse(layout, filters.RangeDate.From)
					if err == nil {
						query = query.
							Where("product_operations.operation_date >= ?",
								date.Add(5*time.Hour).Format(time.RFC3339)).
							Where("product_operations.operation_date < ?",
								date.Add(29*time.Hour).Format(time.RFC3339))
					}
				}
				layout := "01/02/2006"
				from, err_from := time.Parse(layout, filters.RangeDate.From)
				to, err_to := time.Parse(layout, filters.RangeDate.To)

				if err_from == nil && err_to == nil {
					if to.After(from) {
						query = query.
							Where("product_operations.operation_date >= ?",
								from.Add(5*time.Hour).Format(time.RFC3339)).
							Where("product_operations.operation_date < ?",
								to.Add(29*time.Hour).Format(time.RFC3339))
					}
				}
			}
		}
	}

	query.Find(&operations)
	if err := query.Error; err != nil {
		return nil, err
	}

	return operations, nil
}

func (m *ProductsOperationRepo) DeleteProductOperation(productOperation *models.ProductOperation) (*models.ProductOperation, error) {
	query := m.DB.Unscoped().Delete(&productOperation)
	if err := query.Error; err != nil {
		return nil, err
	}

	for _, observer := range m.DeleteProductOperationObserver {
		observer <- productOperation
	}

	return productOperation, nil
}

func (m *ProductsOperationRepo) GetProductOperation(id string) (*models.ProductOperation, error) {
	var productOperation *models.ProductOperation

	query := m.DB.Model(&productOperation).
		Where("id = ?", id)
	if err := query.Error; err != nil {
		return nil, err
	}

	query = query.First(&productOperation)
	if err := query.Error; err != nil {
		return nil, err
	}

	return productOperation, nil
}

func (m *ProductsOperationRepo) SubDeleteProductOperation(ctx context.Context) (<-chan *models.ProductOperation, error) {
	id := utils.RandString(8)
	ch := make(chan *models.ProductOperation)

	go func() {
		<-ctx.Done()
		delete(m.DeleteProductOperationObserver, id)
	}()
	m.DeleteProductOperationObserver[id] = ch

	return ch, nil
}

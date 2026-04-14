package db

import (
	"strings"

	"github.com/servotec/inventory-crud-api/pkg/graph/model"
	"github.com/servotec/inventory-crud-api/pkg/models"
	"gorm.io/gorm"
)

type PropertiesRepo struct {
	DB *gorm.DB
}

func (m *PropertiesRepo) GetProperty(propertyID string) (*models.Property, error) {
	var property models.Property

	query := m.DB.Model(&models.Property{}).
		Where("id = ?", propertyID).
		First(&property)
	if err := query.Error; err != nil {
		return nil, err
	}

	return &property, nil
}

// func (m *PropertiesRepo) GetProperties(productID *string) ([]*models.Property, error) {
// 	var properties []*models.Property

// 	query := m.DB.Model(&models.Property{})
// 	//.Preload("ProductProperty")

// 	if productID != nil {
// 		query = query.Joins("LEFT JOIN product_properties pp ON pp.property_id = properties.id").
// 			Where("pp.product_id = ?", *productID)
// 	}
// 	query.Find(&properties)
// 	if err := query.Error; err != nil {
// 		return nil, err
// 	}

// 	return properties, nil
// }

func (m *PropertiesRepo) GetProperties(filters *model.PropertyFilters) ([]*models.Property, error) {
	var properties []*models.Property

	// 1. Iniciamos la query limpia sobre el catálogo de propiedades
	query := m.DB.Model(&models.Property{})

	// 2. Aplicamos el filtro de búsqueda si el jefe lo solicita
	if filters != nil && filters.SearchName != nil && *filters.SearchName != "" {
		search := "%" + strings.TrimSpace(*filters.SearchName) + "%"
		// Buscamos coincidencias en el nombre (ej: buscar "price" traerá todos los precios)
		query = query.Where("name ILIKE ?", search)
	}

	// if filters.ID != nil {
	// 	query = query.Joins("LEFT JOIN product_properties pp ON pp.property_id = properties.id").
	// 		Where("pp.product_id = ?", *filters.ID)
	// }

	// 3. Ordenamos alfabéticamente para que el frontend lo vea ordenado
	query = query.Order("name ASC")

	if err := query.Find(&properties).Error; err != nil {
		return nil, err
	}

	return properties, nil
}

func (m *PropertiesRepo) CreateProperty(property *models.Property) (*models.Property, error) {
	query := m.DB.Create(&property)
	if err := query.Error; err != nil {
		return nil, err
	}

	return property, nil
}

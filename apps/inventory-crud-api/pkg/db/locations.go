package db

import (
	"github.com/servotec/inventory-crud-api/pkg/models"
	"gorm.io/gorm"
)

type LocationsRepo struct {
	DB *gorm.DB
}

func (m *LocationsRepo) GetLocations() ([]*models.Location, error) {
	var locations []*models.Location

	query := m.DB.Model(&models.Location{}).
		Find(&locations)
	if err := query.Error; err != nil {
		return nil, err
	}

	return locations, nil
}

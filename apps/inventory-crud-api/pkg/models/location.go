package models

import (
	"gorm.io/gorm"
)

type Location struct {
	gorm.Model

	Name     string    `gorm:"uniqueIndex:idx_location_name" json:"name"`
	ParentID *uint     `json:"parent_id"`
	Parent   *Location `json:"parent"`
}

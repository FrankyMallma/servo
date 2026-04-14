package models

import "gorm.io/gorm"

type Category struct {
	gorm.Model
	Name       string      `json:"name"`
	ParentID   *int        `json:"parent_id"`
	Categories []*Category `gorm:"foreignKey:ParentID" json:"categories,omitempty"`
	Parent     *Category   `gorm:"foreignKey:ParentID" json:"parent,omitempty"`
}

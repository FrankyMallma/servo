package models

import (
	"gorm.io/gorm"
)

type Property struct {
	gorm.Model
	Name string `gorm:"unique;not null" json:"name"`
	Type string `json:"type"`
}

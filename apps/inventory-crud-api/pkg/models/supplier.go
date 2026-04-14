package models

import (
	"gorm.io/gorm"
)

type Supplier struct {
	gorm.Model
	CompanyName string `json:"company_name"`
	Contact     string `json:"contact"`
}

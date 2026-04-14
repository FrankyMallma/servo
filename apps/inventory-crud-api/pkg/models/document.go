package models

import "gorm.io/gorm"

type Document struct {
	gorm.Model
	Filename  string `json:"filename"`
	Thumbnail string `json:"thumbnail"`
}

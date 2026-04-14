package db

import (
	"github.com/servotec/inventory-crud-api/pkg/models"
	"gorm.io/gorm"
)

type TagsRepo struct {
	DB                *gorm.DB
	CreateTagObserver map[string]chan *models.Tag
	UpdateTagObserver map[string]chan *models.Tag
	DeleteTagObserver map[string]chan *models.Tag
}

func (m *TagsRepo) GetTags() ([]*models.Tag, error) {
	var tags []*models.Tag

	query := m.DB.Model(&models.Tag{}).
		Preload("InspectionTags").
		Find(&tags)
	if err := query.Error; err != nil {
		return nil, err
	}

	return tags, nil
}

func (m *TagsRepo) GetTag(tagID string) (*models.Tag, error) {
	var tag *models.Tag

	query := m.DB.Model(&tag).
		Where("id = ?", tagID).
		First(&tag)
	if err := query.Error; err != nil {
		return nil, err
	}

	return tag, nil
}

func (m *TagsRepo) CreateTag(tag *models.Tag) (*models.Tag, error) {
	query := m.DB.Model(&models.Tag{}).Create(tag)
	if err := query.Error; err != nil {
		return nil, err
	}

	return tag, nil
}

func (m *TagsRepo) UpdateTag(tag *models.Tag) (*models.Tag, error) {
	query := m.DB.Model(&models.Tag{}).
		Where("id = ?", tag.ID).
		Updates(tag)
	if err := query.Error; err != nil {
		return nil, err
	}

	return tag, nil
}
func (m *TagsRepo) DeleteTag(tag *models.Tag) (*models.Tag, error) {
	query := m.DB.Unscoped().Delete(&tag)
	if err := query.Error; err != nil {
		return nil, err
	}

	return tag, nil
}

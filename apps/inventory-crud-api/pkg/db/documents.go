package db

import (
	"github.com/servotec/inventory-crud-api/pkg/models"
	"gorm.io/gorm"
)

type DocumentsRepo struct {
	DB                     *gorm.DB
	CreateDocumentObserver map[string]chan *models.Document
	UpdateDocumentObserver map[string]chan *models.Document
	DeleteDocumentObserver map[string]chan *models.Document
}

func (m *DocumentsRepo) GetDocuments(ids []string) ([]*models.Document, error) {
	var documents []*models.Document

	query := m.DB.Model(&models.Document{}).
		Where("id IN ?", ids).
		Find(&documents)
	if err := query.Error; err != nil {
		return nil, err
	}

	return documents, nil
}

func (m *DocumentsRepo) GetDocument(id string) (*models.Document, error) {
	var document models.Document

	query := m.DB.Model(&models.Document{}).
		Where("id = ?", id).
		Find(&document)
	if err := query.Error; err != nil {
		return nil, err
	}

	return &document, nil
}

func (m *DocumentsRepo) CreateDocument(document *models.Document) (*models.Document, error) {
	query := m.DB.Model(&models.Document{}).Create(&document)
	if err := query.Error; err != nil {
		return nil, err
	}
	if m.CreateDocumentObserver != nil {
		for _, observer := range m.CreateDocumentObserver {
			observer <- document
		}
	}

	return document, nil
}

func (m *DocumentsRepo) CreateDocuments(documents []*models.Document) ([]*models.Document, error) {
	query := m.DB.Model(&models.Document{}).Create(&documents)
	if err := query.Error; err != nil {
		return nil, err
	}

	if m.CreateDocumentObserver != nil {
		for _, document := range documents {
			for _, observer := range m.CreateDocumentObserver {
				observer <- document
			}
		}
	}

	return documents, nil
}

func (m *DocumentsRepo) DeleteDocument(document *models.Document) (*models.Document, error) {
	query := m.DB.Unscoped().Delete(&document)
	if err := query.Error; err != nil {
		return nil, err
	}
	if m.DeleteDocumentObserver != nil {
		for _, observer := range m.DeleteDocumentObserver {
			observer <- document
		}
	}

	return document, nil
}

func (m *DocumentsRepo) DeleteDocuments(documents []*models.Document) ([]*models.Document, error) {
	query := m.DB.Unscoped().
		Delete(&documents)
	if err := query.Error; err != nil {
		return nil, err
	}
	if m.DeleteDocumentObserver != nil {
		for _, document := range documents {
			for _, observer := range m.DeleteDocumentObserver {
				observer <- document
			}
		}
	}

	return documents, nil
}

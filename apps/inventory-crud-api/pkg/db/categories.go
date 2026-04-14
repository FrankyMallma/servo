package db

import (
	"github.com/servotec/inventory-crud-api/pkg/models"
	"gorm.io/gorm"
)

type CategoriesRepo struct {
	DB *gorm.DB
}

func (m *CategoriesRepo) GetCategories() ([]*models.Category, error) {
	var category []*models.Category

	query := m.DB.Model(&models.Category{}).
		Find(&category)
	if err := query.Error; err != nil {
		return nil, err
	}

	return category, nil
}

func (m *CategoriesRepo) GetCategory(id string) (*models.Category, error) {
	var category models.Category

	query := m.DB.Model(models.Category{}).
		Where("id = ?", id).
		First(&category)
	if err := query.Error; err != nil {
		return nil, err
	}

	return &category, nil
}

func (r *CategoriesRepo) CreateCategoryProduct(cp *models.CategoryProduct) error {
	return r.DB.Create(cp).Error
}

func (r *CategoriesRepo) UpdateCategoryProduct(productID uint, categoryID uint) error {
	var cp models.CategoryProduct

	// Buscamos si el producto ya tiene una categoría asignada
	result := r.DB.Where("product_id = ?", productID).First(&cp)

	if result.Error != nil {
		// Si no existe (GORM devuelve error record not found), la creamos
		newCP := models.CategoryProduct{
			ProductID:  productID,
			CategoryID: categoryID,
		}
		return r.DB.Create(&newCP).Error
	}

	// Si existe, actualizamos el CategoryID
	return r.DB.Model(&cp).Update("category_id", categoryID).Error
}

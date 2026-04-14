package db

import (
	"fmt"
	"log"
	"os"
	"time"

	"github.com/servotec/inventory-crud-api/pkg/models"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	// "gorm.io/gorm/logger"
)

type DBClient struct {
	DB                    *gorm.DB
	SuppliersRepo         SuppliersRepo
	ProductsRepo          ProductsRepo
	PropertiesRepo        PropertiesRepo
	ProductsOperationRepo ProductsOperationRepo
	LocationsRepo         LocationsRepo
	TagsRepo              TagsRepo
	DocumentsRepo         DocumentsRepo
	CategoriesRepo        CategoriesRepo
}

func NewDBClient() (*DBClient, error) {
	var host = os.Getenv("DB_HOST")
	var port = os.Getenv("DB_PORT")
	var user = os.Getenv("DB_USER")
	var password = os.Getenv("DB_PASSWORD")
	var dbname = os.Getenv("DB_NAME")

	var DSN = fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s TimeZone=UTC", host, port, user, password, dbname)
	db, err := gorm.Open(postgres.Open(DSN), &gorm.Config{
		// Logger: logger.Default.LogMode(logger.Info),
		NowFunc: func() time.Time {
			return time.Now().UTC()
		},
	})

	if err != nil {
		return nil, err
	}
	// AutoMigrate
	db.AutoMigrate(models.Supplier{})
	db.AutoMigrate(models.Product{})
	db.AutoMigrate(models.ProductDocument{})
	db.AutoMigrate(models.Property{})
	db.AutoMigrate(models.ProductProperty{})
	db.AutoMigrate(models.ProductOperation{})
	db.AutoMigrate(models.Location{})
	db.AutoMigrate(models.Category{})
	db.AutoMigrate(models.CategoryProduct{})
	db.AutoMigrate(models.Tag{})
	db.AutoMigrate(models.Document{})

	log.Println("DB connected")

	return &DBClient{
		DB: db,
		SuppliersRepo: SuppliersRepo{
			DB:                     db,
			CreateSupplierObserver: map[string]chan *models.Supplier{},
			UpdateSupplierObserver: map[string]chan *models.Supplier{},
			DeleteSupplierObserver: map[string]chan *models.Supplier{},
		},
		ProductsRepo: ProductsRepo{
			DB:                    db,
			CreateProductObserver: map[string]chan *models.Product{},
			UpdateProductObserver: map[string]chan *models.Product{},
			DeleteProductObserver: map[string]chan *models.Product{},
		},
		PropertiesRepo: PropertiesRepo{
			DB: db,
		},
		ProductsOperationRepo: ProductsOperationRepo{
			DB: db,
		},
		LocationsRepo: LocationsRepo{
			DB: db,
		},
		CategoriesRepo: CategoriesRepo{
			DB: db,
		},
		TagsRepo: TagsRepo{
			DB:                db,
			CreateTagObserver: map[string]chan *models.Tag{},
			UpdateTagObserver: map[string]chan *models.Tag{},
			DeleteTagObserver: map[string]chan *models.Tag{},
		},
		DocumentsRepo: DocumentsRepo{
			DB:                     db,
			CreateDocumentObserver: map[string]chan *models.Document{},
			UpdateDocumentObserver: map[string]chan *models.Document{},
			DeleteDocumentObserver: map[string]chan *models.Document{},
		},
	}, nil
}

func (c *DBClient) Close() error {
	if c.DB == nil {
		return nil
	}
	db, err := c.DB.DB()
	if err != nil {
		return fmt.Errorf("failed to get underlying db gorm: %w", err)
	}

	log.Println("Closing database connection pool...")
	return db.Close()
}

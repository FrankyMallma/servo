package models

import (
	"strconv"
	"time"

	"gorm.io/gorm"
)

type Product struct {
	gorm.Model
	Sku         string              `gorm:"unique;not null" json:"sku"`
	Name        string              `gorm:"not null" json:"name"`
	Slug        string              `gorm:"unique" json:"slug"`
	Description string              `json:"description"`
	SupplierID  uint                `json:"supplier_id"`
	Supplier    Supplier            `gorm:"foreignKey:SupplierID" json:"supplier"`
	Properties  []*ProductProperty  `gorm:"foreignKey:ProductID;constraint:OnDelete:CASCADE" json:"properties"`
	Category    *CategoryProduct    `gorm:"foreignKey:ProductID;constraint:OnDelete:CASCADE" json:"category"`
	Operations  []*ProductOperation `gorm:"foreignKey:ProductID;constraint:OnDelete:CASCADE" json:"operations"`
	Documents   []*ProductDocument  `gorm:"foreignKey:ProductID;constraint:OnDelete:CASCADE;" json:"documents"`
}

type ProductProperty struct {
	gorm.Model
	ProductID  uint     `gorm:"primaryKey" json:"product_id"`
	PropertyID uint     `gorm:"primaryKey" json:"property_id"`
	Property   Property `gorm:"foreignKey:PropertyID;constraint:OnDelete:CASCADE" json:"property"`
	Value      string   `json:"value"`
}

type CategoryProduct struct {
	gorm.Model
	CategoryID uint     `gorm:"primaryKey" json:"category_id"`
	ProductID  uint     `gorm:"primaryKey" json:"product_id"`
	Product    Product  `gorm:"constraint:OnDelete:CASCADE;"`
	Category   Category `gorm:"constraint:OnDelete:CASCADE;"`
}

type ProductDocument struct {
	gorm.Model
	ProductID  uint     `json:"product_id"`
	DocumentID uint     `json:"document_id"`
	Product    Product  `gorm:"foreignKey:ProductID;constraint:OnDelete:CASCADE;" json:"product"`
	Document   Document `gorm:"foreignKey:DocumentID;constraint:OnDelete:CASCADE;" json:"document"`
	Type       string   `json:"type"`
}

// func (p *Product) GetStock(location string) float64 {
// 	stock := float64(0)
// 	for _, o := range p.Operations {
// 		if o.GetToLocation() == location {
// 			stock = stock + o.Quantity
// 		}
// 		if o.GetFromLocation() == location {
// 			stock = stock - o.Quantity
// 		}
// 	}
// 	return stock
// }

//

func (p *Product) GetStock(location string) float64 {
	stock := float64(0)

	for _, o := range p.Operations {
		if o.To == location {
			stock += o.Quantity
		}
		if o.From == location {
			stock -= o.Quantity
		}
	}
	return stock
}

// GetStockTotalAlmacen sumaría el padre y todos los hijos
func (p *Product) GetStockTotalAlmacen() float64 {
	// Esta lógica sumaría cualquier cosa que tenga como destino "ALMACEN" o sus hijos
	stock := float64(0)
	for _, o := range p.Operations {
		// Si el destino es "ALMACEN" o el padre del destino es "ALMACEN"
		if o.GetToLocation() == "ALMACEN" {
			stock += o.Quantity
		}
		if o.GetFromLocation() == "ALMACEN" {
			stock -= o.Quantity
		}
	}
	return stock
}

//

// GetStockUpToDate calcula el stock hasta una fecha determinada (útil para reportes históricos)
func (p *Product) GetStockUpToDate(locationName string, upTo time.Time) float64 {
	var stock float64 = 0
	for _, op := range p.Operations {
		if op.OperationDate.Before(upTo) || op.OperationDate.Equal(upTo) {
			if op.ToLocation.Name == locationName {
				stock += op.Quantity
			}
			if op.FromLocation.Name == locationName {
				stock -= op.Quantity
			}
		}
	}
	return stock
}

// --- MÉTODOS DE PRECIOS (Desde ProductProperty) ---

// Helper interno para buscar valores en el slice de propiedades y convertirlos a float
func (p *Product) getPriceFromProperty(propertyName string) float64 {
	for _, pp := range p.Properties {
		if pp.Property.Name == propertyName {
			val, err := strconv.ParseFloat(pp.Value, 64)
			if err == nil {
				return val
			}
		}
	}
	return 0
}

func (p *Product) GetSupplierPrice() float64 {
	return p.getPriceFromProperty("supplier_price")
}

func (p *Product) GetWholesalePrice() float64 {
	return p.getPriceFromProperty("wholesale_price")
}

func (p *Product) GetRetailPrice() float64 {
	return p.getPriceFromProperty("retail_price")
}

// --- MÉTODOS DE FECHAS DE ACTUALIZACIÓN ---

func (p *Product) GetLastSupplierPriceUpdated() time.Time {
	for _, pp := range p.Properties {
		if pp.Property.Name == "supplier_price" {
			return pp.UpdatedAt
		}
	}
	return time.Time{}
}

func (p *Product) GetLastWholesalePriceUpdated() time.Time {
	for _, pp := range p.Properties {
		if pp.Property.Name == "wholesale_price" {
			return pp.UpdatedAt
		}
	}
	return time.Time{}
}

func (p *Product) GetLastRetailPriceUpdated() time.Time {
	for _, pp := range p.Properties {
		if pp.Property.Name == "retail_price" {
			return pp.UpdatedAt
		}
	}
	return time.Time{}
}

func (p *Product) GetSupplier() string {
	// Verificamos si la relación Supplier está cargada y tiene nombre
	if p.Supplier.CompanyName != "" {
		return p.Supplier.CompanyName
	}
	return ""
}

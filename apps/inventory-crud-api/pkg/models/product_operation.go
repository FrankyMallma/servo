package models

import (
	"time"

	"gorm.io/gorm"
)

type ProductOperation struct {
	gorm.Model
	OperationDate time.Time `json:"operation_date"`
	Product       Product   `json:"product"`
	ProductID     uint      `json:"product_id"`
	Quantity      float64   `json:"quantity"`
	UnitPrice     float64   `json:"unit_price"`
	From          string    `json:"from"`
	FromLocation  Location  `gorm:"foreignKey:From;references:Name" json:"from_location"`
	To            string    `json:"to"`
	ToLocation    Location  `gorm:"foreignKey:To;references:Name" json:"to_location"`
	ModifiedUser  string    `json:"modified_user"`
	Observations  string    `json:"observations"`
}

func (op *ProductOperation) GetFromLocation() string {
	if op == nil {
		return ""
	}

	// Define main locations
	mainLocations := map[string]bool{
		"ALMACEN":   true,
		"PROVEEDOR": true,
		"VENTAS":    true,
	}

	// Check if FromLocation exists and has a name
	if op.FromLocation.Name != "" {
		// Check if this is a main location
		if mainLocations[op.FromLocation.Name] {
			return op.FromLocation.Name
		}

		// Check if parent is a main location (with safe nil check)
		if op.FromLocation.Parent != nil && op.FromLocation.Parent.Name != "" {
			if mainLocations[op.FromLocation.Parent.Name] {
				return op.FromLocation.Parent.Name
			}
		}
	}

	// Fallback to From field with validation
	if op.From != "" {
		// Check if From is a main location
		if mainLocations[op.From] {
			return op.From
		}
	}

	return op.From // or return op.From if you prefer the original value
}

func (op *ProductOperation) GetToLocation() string {
	if op == nil {
		return ""
	}

	// Define main locations
	mainLocations := map[string]bool{
		"ALMACEN":   true,
		"PROVEEDOR": true,
		"VENTAS":    true,
	}

	// Check if ToLocation exists and has a name
	if op.ToLocation.Name != "" {
		// Check if this is a main location
		if mainLocations[op.ToLocation.Name] {
			return op.ToLocation.Name
		}

		// Check if parent is a main location (with safe nil check)
		if op.ToLocation.Parent != nil && op.ToLocation.Parent.Name != "" {
			if mainLocations[op.ToLocation.Parent.Name] {
				return op.ToLocation.Parent.Name
			}
		}
	}

	// Fallback to To field with validation
	if op.To != "" {
		// Check if To is a main location
		if mainLocations[op.To] {
			return op.To
		}
	}

	return op.To // or return op.To if you prefer the original value
}

//

// GetType determina si para una ubicación específica la operación es de Entrada, Salida o Transferencia
func (op *ProductOperation) GetType(location string) string {
	from := op.GetFromLocation()
	to := op.GetToLocation()

	if to == location && from == "" {
		return "INPUT"
	}
	if from == location && to == "" {
		return "OUTPUT"
	}
	if (from == location || to == location) && from != "" && to != "" {
		return "TRANSFER"
	}
	return "NONE"
}

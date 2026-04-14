package resolver

import (
	"github.com/servotec/go-resources/pkg/nats"
	"github.com/servotec/inventory-crud-api/pkg/db"
)

// This file will not be regenerated automatically.
//
// It serves as dependency injection for your app, add any dependencies you require here.

type Resolver struct {
	DB *db.DBClient
	Nc *nats.NatsClient
	//Loaders *loaders.Loaders
}

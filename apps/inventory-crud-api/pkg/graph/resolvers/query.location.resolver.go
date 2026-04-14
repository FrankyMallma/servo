package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/models"
)

// Locations is the resolver for the locations field.
func (r *queryResolver) Locations(ctx context.Context) ([]*models.Location, error) {
	return r.DB.LocationsRepo.GetLocations()
}

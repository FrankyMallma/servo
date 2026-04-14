package resolver

import (
	"context"

	"github.com/servotec/inventory-crud-api/pkg/models"
)

// Tags is the resolver for the tags field.
func (r *queryResolver) Tags(ctx context.Context) ([]*models.Tag, error) {
	return r.DB.TagsRepo.GetTags()
}

// Tag is the resolver for the tag field.
func (r *queryResolver) Tag(ctx context.Context, tagID string) (*models.Tag, error) {
	return r.DB.TagsRepo.GetTag(tagID)
}

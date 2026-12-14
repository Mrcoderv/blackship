package persistent

import (
	"context"

	"gorm.io/gorm"
)

func NewEnterpriseUpsert(db *gorm.DB) func(ctx context.Context, registryID, name, slug, status string) error {
	return func(ctx context.Context, registryID, name, slug, status string) error {
		db := db.WithContext(ctx)
		res := db.Exec(`UPDATE enterprise SET name = ?, status = ?, updated_at = now()
			WHERE god_registry_id = ? AND deleted_at IS NULL`, name, status, registryID)
		if res.Error != nil || res.RowsAffected > 0 {
			return res.Error
		}
		res = db.Exec(`UPDATE enterprise SET god_registry_id = ?, name = ?, status = ?, updated_at = now()
			WHERE slug = ? AND god_registry_id IS NULL AND deleted_at IS NULL`, registryID, name, status, slug)
		if res.Error != nil || res.RowsAffected > 0 {
			return res.Error
		}
		return db.Exec(`INSERT INTO enterprise (name, slug, god_registry_id, status) VALUES (?, ?, ?, ?)`,
			name, slug, registryID, status).Error
	}
}

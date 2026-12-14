package privateagentlink

import (
	"context"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"adapter/persistent"
	"pkg/infrastructure/auth"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func TestGodSyncAuthAndValidation(t *testing.T) {
	saved := 0
	upsert := func(context.Context, string, string, string, string) error { saved++; return nil }
	call := func(secret, header, body string) int {
		mux := http.NewServeMux()
		RegisterGodSync(mux, secret, upsert)
		req := httptest.NewRequest(http.MethodPost, auth.GodSyncPath, strings.NewReader(body))
		req.Header.Set("Authorization", header)
		w := httptest.NewRecorder()
		auth.Handler(nil, "", mux, nil).ServeHTTP(w, req)
		return w.Code
	}
	good := `{"god_registry_id":"r","name":"N","slug":"s","status":"ACTIVE"}`

	assert.Equal(t, http.StatusUnauthorized, call("", "Bearer ", good))
	assert.Equal(t, http.StatusUnauthorized, call("s3cret", "Bearer wrong", good))
	assert.Equal(t, http.StatusBadRequest, call("s3cret", "Bearer s3cret", `{"status":"ACTIVE"}`))
	assert.Zero(t, saved)
	assert.Equal(t, http.StatusNoContent, call("s3cret", "Bearer s3cret", good))
	assert.Equal(t, 1, saved)
}

func TestEnterpriseUpsert(t *testing.T) {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		t.Skip("DATABASE_URL not set")
	}
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	require.NoError(t, err)
	tx := db.Begin()
	defer tx.Rollback()
	require.NoError(t, tx.Exec(`INSERT INTO enterprise (name, slug) VALUES ('Imported', 'zz-imported')`).Error)

	upsert := persistent.NewEnterpriseUpsert(tx)
	ctx := context.Background()
	require.NoError(t, upsert(ctx, "zz-reg-new", "New", "zz-new", "ACTIVE"))
	require.NoError(t, upsert(ctx, "zz-reg-new", "Renamed", "zz-new", "SUSPENDED"))
	require.NoError(t, upsert(ctx, "zz-reg-imp", "Claimed", "zz-imported", "ACTIVE"))

	var rows []string
	require.NoError(t, tx.Raw(`SELECT slug || ':' || name || ':' || god_registry_id || ':' || status
		FROM enterprise WHERE slug LIKE 'zz-%' ORDER BY slug`).Scan(&rows).Error)
	assert.Equal(t, []string{"zz-imported:Claimed:zz-reg-imp:ACTIVE", "zz-new:Renamed:zz-reg-new:SUSPENDED"}, rows)
}

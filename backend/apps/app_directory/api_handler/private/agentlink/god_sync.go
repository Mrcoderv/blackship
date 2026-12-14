package privateagentlink

import (
	"context"
	"crypto/subtle"
	"encoding/json"
	"log"
	"net/http"
	"strings"

	"pkg/infrastructure/auth"
)

type upsertEnterprise func(ctx context.Context, registryID, name, slug, status string) error

func RegisterGodSync(mux *http.ServeMux, secret string, upsert upsertEnterprise) {
	mux.HandleFunc("POST "+auth.GodSyncPath, func(w http.ResponseWriter, r *http.Request) {
		got, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
		if secret == "" || !ok || subtle.ConstantTimeCompare([]byte(got), []byte(secret)) != 1 {
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}
		var in struct {
			RegistryID string `json:"god_registry_id"`
			Name       string `json:"name"`
			Slug       string `json:"slug"`
			Status     string `json:"status"`
		}
		if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4<<10)).Decode(&in); err != nil ||
			in.RegistryID == "" || in.Name == "" || in.Slug == "" || (in.Status != "ACTIVE" && in.Status != "SUSPENDED") {
			http.Error(w, "god_registry_id, name, slug and status (ACTIVE or SUSPENDED) are required", http.StatusBadRequest)
			return
		}
		if err := upsert(r.Context(), in.RegistryID, in.Name, in.Slug, in.Status); err != nil {
			log.Println("god sync:", err)
			http.Error(w, "could not save the company (is the slug used by another one?)", http.StatusInternalServerError)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})
}

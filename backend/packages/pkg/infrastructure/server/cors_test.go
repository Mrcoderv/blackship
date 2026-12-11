package server

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestCorsAllowsOnlyListedOrigins(t *testing.T) {
	h := cors([]string{"https://a.test", "https://b.test"}, http.NewServeMux(), http.HandlerFunc(func(http.ResponseWriter, *http.Request) {}))
	for origin, want := range map[string]string{"https://b.test": "https://b.test", "https://evil.test": ""} {
		r := httptest.NewRequest(http.MethodGet, "/", nil)
		r.Header.Set("Origin", origin)
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		if got := w.Header().Get("Access-Control-Allow-Origin"); got != want {
			t.Errorf("origin %s: got %q, want %q", origin, got, want)
		}
	}
}

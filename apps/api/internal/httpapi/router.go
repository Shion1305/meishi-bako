package httpapi

import (
	"net/http"

	"github.com/Shion1305/meishi-bako/apps/api/internal/preview"
)

func New() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", healthy)
	// All preview data is embedded. There are no external dependencies yet.
	mux.HandleFunc("GET /readyz", healthy)
	mux.HandleFunc("GET /api/v1/preview", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, preview.Directory)
	})
	return mux
}

func healthy(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, `{"status":"ok"}`)
}

func writeJSON(w http.ResponseWriter, body string) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Cache-Control", "no-store")
	_, _ = w.Write([]byte(body))
}

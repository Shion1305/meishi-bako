package httpapi

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestReadOnlyRoutes(t *testing.T) {
	handler := New()
	for _, tc := range []struct {
		method string
		path   string
		status int
	}{
		{"GET", "/healthz", 200},
		{"GET", "/readyz", 200},
		{"GET", "/api/v1/preview", 200},
		{"POST", "/api/v1/preview", 405},
		{"DELETE", "/api/v1/preview", 405},
		{"GET", "/api/v1/contacts", 404},
	} {
		t.Run(tc.method+" "+tc.path, func(t *testing.T) {
			w := httptest.NewRecorder()
			handler.ServeHTTP(w, httptest.NewRequest(tc.method, tc.path, nil))
			if w.Code != tc.status {
				t.Fatalf("got status %d, want %d", w.Code, tc.status)
			}
			if tc.status == http.StatusOK {
				if w.Header().Get("Content-Type") != "application/json" || !json.Valid(w.Body.Bytes()) {
					t.Fatal("expected JSON response")
				}
				if w.Header().Get("Cache-Control") != "no-store" {
					t.Fatal("unexpected cache policy")
				}
				if tc.path != "/api/v1/preview" && w.Body.String() != `{"status":"ok"}` {
					t.Fatal("unexpected probe response")
				}
			}
		})
	}
}

func TestPreviewData(t *testing.T) {
	w := httptest.NewRecorder()
	New().ServeHTTP(w, httptest.NewRequest("GET", "/api/v1/preview", nil))
	var body struct {
		Contacts []struct{ ID, Email string }
	}
	if err := json.NewDecoder(w.Body).Decode(&body); err != nil {
		t.Fatal(err)
	}
	if len(body.Contacts) == 0 {
		t.Fatal("empty preview")
	}
	seen := map[string]bool{}
	for _, c := range body.Contacts {
		if c.ID == "" || seen[c.ID] {
			t.Errorf("missing or duplicate ID %q", c.ID)
		}
		seen[c.ID] = true
		if !strings.HasSuffix(c.Email, ".example") {
			t.Errorf("expected a reserved example domain for %s", c.ID)
		}
	}
}

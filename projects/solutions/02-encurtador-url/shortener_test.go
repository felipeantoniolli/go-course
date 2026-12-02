package shortener

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
)

func TestCreateAndRedirect(t *testing.T) {
	handler := NewHandler(NewMemoryStore())
	request := httptest.NewRequest(http.MethodPost, "/shorten", bytes.NewBufferString(`{"url":"https://example.com/docs"}`))
	request.Header.Set("Content-Type", "application/json")
	created := httptest.NewRecorder()
	handler.ServeHTTP(created, request)
	if created.Code != http.StatusCreated {
		t.Fatalf("POST status = %d, want %d; body=%s", created.Code, http.StatusCreated, created.Body)
	}
	var body struct {
		Code string `json:"code"`
	}
	if err := json.Unmarshal(created.Body.Bytes(), &body); err != nil || body.Code == "" {
		t.Fatalf("POST body = %q, want JSON with code", created.Body)
	}

	redirect := httptest.NewRecorder()
	handler.ServeHTTP(redirect, httptest.NewRequest(http.MethodGet, "/"+body.Code, nil))
	if redirect.Code != http.StatusFound || redirect.Header().Get("Location") != "https://example.com/docs" {
		t.Fatalf("GET = %d Location %q, want 302 to original URL", redirect.Code, redirect.Header().Get("Location"))
	}
}

func TestRejectsInvalidRequests(t *testing.T) {
	handler := NewHandler(NewMemoryStore())
	tests := []struct {
		name string
		body string
		want int
	}{
		{name: "malformed json", body: `{"url":`, want: http.StatusBadRequest},
		{name: "relative url", body: `{"url":"/relative"}`, want: http.StatusUnprocessableEntity},
		{name: "unsupported scheme", body: `{"url":"ftp://example.com/a"}`, want: http.StatusUnprocessableEntity},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			recorder := httptest.NewRecorder()
			handler.ServeHTTP(recorder, httptest.NewRequest(http.MethodPost, "/shorten", bytes.NewBufferString(tt.body)))
			if recorder.Code != tt.want {
				t.Fatalf("status = %d, want %d; body=%s", recorder.Code, tt.want, recorder.Body)
			}
		})
	}
}

func TestUnknownCodeIsNotFound(t *testing.T) {
	recorder := httptest.NewRecorder()
	NewHandler(NewMemoryStore()).ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/missing", nil))
	if recorder.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want %d", recorder.Code, http.StatusNotFound)
	}
}

func TestHealthEndpoint(t *testing.T) {
	recorder := httptest.NewRecorder()
	NewHandler(NewMemoryStore()).ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/health", nil))
	if recorder.Code != http.StatusOK || recorder.Body.String() != "ok\n" {
		t.Fatalf("health = %d %q, want 200 %q", recorder.Code, recorder.Body.String(), "ok\n")
	}
}

func TestMemoryStoreConcurrentAccess(t *testing.T) {
	store := NewMemoryStore()
	const count = 100
	var group sync.WaitGroup
	for i := 0; i < count; i++ {
		group.Add(1)
		go func(i int) {
			defer group.Done()
			code := fmt.Sprintf("code-%d", i)
			if err := store.Save(code, "https://example.com/"+code); err != nil {
				t.Errorf("Save() error = %v", err)
			}
			if _, ok := store.Find(code); !ok {
				t.Errorf("Find(%q) did not find saved code", code)
			}
		}(i)
	}
	group.Wait()
}

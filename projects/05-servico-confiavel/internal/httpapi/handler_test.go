package httpapi

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"golearn.dev/servico-confiavel/internal/jobs"
)

func TestCreateJobIsIdempotentAndReturnsStatus(t *testing.T) {
	service, err := jobs.NewService(2, func(context.Context, jobs.Job) error { return nil })
	if err != nil {
		t.Fatal(err)
	}
	handler := New(service)
	request := func(body string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodPost, "/jobs", strings.NewReader(body))
		req.Header.Set("Idempotency-Key", "request-1")
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		return res
	}
	first := request(`{"payload":"send-email"}`)
	if first.Code != http.StatusAccepted {
		t.Fatalf("first status = %d, body=%s", first.Code, first.Body)
	}
	retry := request(`{"payload":"send-email"}`)
	if retry.Code != http.StatusOK {
		t.Fatalf("retry status = %d, body=%s", retry.Code, retry.Body)
	}
	conflict := request(`{"payload":"different"}`)
	if conflict.Code != http.StatusConflict {
		t.Fatalf("conflict status = %d", conflict.Code)
	}
}

func TestCreateJobValidatesInputAndQueueCapacity(t *testing.T) {
	service, err := jobs.NewService(1, func(context.Context, jobs.Job) error { return nil })
	if err != nil {
		t.Fatal(err)
	}
	handler := New(service)
	missingKey := httptest.NewRequest(http.MethodPost, "/jobs", strings.NewReader(`{"payload":"x"}`))
	missingKeyResult := httptest.NewRecorder()
	handler.ServeHTTP(missingKeyResult, missingKey)
	if missingKeyResult.Code != http.StatusBadRequest {
		t.Fatalf("missing key status = %d", missingKeyResult.Code)
	}
	unknownField := httptest.NewRequest(http.MethodPost, "/jobs", strings.NewReader(`{"payload":"x","admin":true}`))
	unknownField.Header.Set("Idempotency-Key", "k1")
	unknownFieldResult := httptest.NewRecorder()
	handler.ServeHTTP(unknownFieldResult, unknownField)
	if unknownFieldResult.Code != http.StatusBadRequest {
		t.Fatalf("unknown field status = %d", unknownFieldResult.Code)
	}
	tooLarge := httptest.NewRequest(http.MethodPost, "/jobs", strings.NewReader(`{"payload":"`+strings.Repeat("x", (1<<20)+1)+`"}`))
	tooLarge.Header.Set("Idempotency-Key", "large")
	tooLargeResult := httptest.NewRecorder()
	handler.ServeHTTP(tooLargeResult, tooLarge)
	if tooLargeResult.Code != http.StatusRequestEntityTooLarge {
		t.Fatalf("large body status = %d", tooLargeResult.Code)
	}
	for i := 1; i <= 2; i++ {
		req := httptest.NewRequest(http.MethodPost, "/jobs", strings.NewReader(`{"payload":"work`+string(rune('0'+i))+`"}`))
		req.Header.Set("Idempotency-Key", "k"+string(rune('0'+i)))
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		want := http.StatusAccepted
		if i == 2 {
			want = http.StatusServiceUnavailable
		}
		if res.Code != want {
			t.Fatalf("submit %d status = %d, want %d", i, res.Code, want)
		}
		if i == 2 && res.Header().Get("Retry-After") != "1" {
			t.Fatal("full queue response has no Retry-After")
		}
	}
}

func TestGetJobAndReadinessShutdown(t *testing.T) {
	service, err := jobs.NewService(1, func(context.Context, jobs.Job) error { return nil })
	if err != nil {
		t.Fatal(err)
	}
	if _, _, err := service.Submit("visible", "payload"); err != nil {
		t.Fatal(err)
	}
	handler := New(service)
	get := httptest.NewRecorder()
	handler.ServeHTTP(get, httptest.NewRequest(http.MethodGet, "/jobs/visible", nil))
	if get.Code != http.StatusOK || !strings.Contains(get.Body.String(), `"status":"queued"`) {
		t.Fatalf("get status/body = %d %s", get.Code, get.Body)
	}
	missing := httptest.NewRecorder()
	handler.ServeHTTP(missing, httptest.NewRequest(http.MethodGet, "/jobs/missing", nil))
	if missing.Code != http.StatusNotFound {
		t.Fatalf("missing status = %d", missing.Code)
	}
	ctx, cancel := context.WithTimeout(context.Background(), time.Second)
	defer cancel()
	if err := service.Shutdown(ctx); err != nil {
		t.Fatal(err)
	}
	ready := httptest.NewRecorder()
	handler.ServeHTTP(ready, httptest.NewRequest(http.MethodGet, "/readyz", nil))
	if ready.Code != http.StatusServiceUnavailable {
		t.Fatalf("ready status after shutdown = %d", ready.Code)
	}
}

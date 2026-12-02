package httpapi

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"

	"golearn.dev/servico-confiavel/internal/jobs"
)

type Handler struct{ service *jobs.Service }

func New(service *jobs.Service) http.Handler {
	h := &Handler{service: service}
	mux := http.NewServeMux()
	mux.HandleFunc("POST /jobs", h.create)
	mux.HandleFunc("GET /jobs/{id}", h.get)
	mux.HandleFunc("GET /readyz", h.ready)
	return mux
}

func (h *Handler) create(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	var input struct {
		Payload string `json:"payload"`
	}
	if err := decoder.Decode(&input); err != nil {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			http.Error(w, "request body too large", http.StatusRequestEntityTooLarge)
		} else {
			http.Error(w, "invalid request body", http.StatusBadRequest)
		}
		return
	}
	var extra any
	if err := decoder.Decode(&extra); !errors.Is(err, io.EOF) {
		http.Error(w, "request body must contain one JSON value", http.StatusBadRequest)
		return
	}
	job, created, err := h.service.Submit(r.Header.Get("Idempotency-Key"), input.Payload)
	switch {
	case errors.Is(err, jobs.ErrInvalidJob):
		http.Error(w, "Idempotency-Key and payload are required", http.StatusBadRequest)
	case errors.Is(err, jobs.ErrConflict):
		http.Error(w, "idempotency key already used", http.StatusConflict)
	case errors.Is(err, jobs.ErrQueueFull):
		w.Header().Set("Retry-After", "1")
		http.Error(w, "queue is full", http.StatusServiceUnavailable)
	case errors.Is(err, jobs.ErrClosed):
		http.Error(w, "service is shutting down", http.StatusServiceUnavailable)
	case err != nil:
		http.Error(w, "internal error", http.StatusInternalServerError)
	default:
		status := http.StatusOK
		if created {
			status = http.StatusAccepted
		}
		writeJSON(w, status, job)
	}
}

func (h *Handler) get(w http.ResponseWriter, r *http.Request) {
	job, err := h.service.Get(r.PathValue("id"))
	if errors.Is(err, jobs.ErrNotFound) {
		http.NotFound(w, r)
		return
	}
	if err != nil {
		http.Error(w, "internal error", http.StatusInternalServerError)
		return
	}
	writeJSON(w, http.StatusOK, job)
}

func (h *Handler) ready(w http.ResponseWriter, _ *http.Request) {
	if !h.service.Ready() {
		http.Error(w, "not ready", http.StatusServiceUnavailable)
		return
	}
	w.WriteHeader(http.StatusOK)
	_, _ = io.WriteString(w, "ready\n")
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

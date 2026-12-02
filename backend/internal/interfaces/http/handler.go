package httpapi

import (
	"context"
	"encoding/json"
	"golearn/backend/internal/application"
	"golearn/backend/internal/application/auth"
	"golearn/backend/internal/domain"
	"golearn/backend/internal/infrastructure/postgres"
	"net/http"
	"strings"
	"time"
)

type Handler struct {
	execute *application.ExecuteCode
	auth    *auth.Service
	store   *postgres.Store
}

func NewHandler(u *application.ExecuteCode, a *auth.Service, s *postgres.Store) *Handler {
	return &Handler{execute: u, auth: a, store: s}
}
func (h *Handler) Routes() http.Handler {
	m := http.NewServeMux()
	m.HandleFunc("GET /api/v1/health", func(w http.ResponseWriter, r *http.Request) { writeJSON(w, 200, map[string]string{"status": "ok"}) })
	m.HandleFunc("POST /api/v1/playground/execute", h.executeCode)
	m.HandleFunc("POST /api/v1/auth/register", h.register)
	m.HandleFunc("POST /api/v1/auth/login", h.login)
	m.HandleFunc("GET /api/v1/progress/{course}", h.getProgress)
	m.HandleFunc("PUT /api/v1/progress/{course}", h.saveProgress)
	return cors(m)
}
func (h *Handler) executeCode(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 66*1024)
	var in domain.ExecutionRequest
	if json.NewDecoder(r.Body).Decode(&in) != nil {
		writeJSON(w, 400, map[string]string{"error": "corpo inválido: informe {code: string}"})
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 13*time.Second)
	defer cancel()
	result, err := h.execute.Run(ctx, in.Code)
	if err != nil {
		writeJSON(w, 400, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, 200, result)
}
func (h *Handler) register(w http.ResponseWriter, r *http.Request) {
	var c auth.Credentials
	if !decode(w, r, &c) {
		return
	}
	s, err := h.auth.Register(r.Context(), c)
	if err != nil {
		if strings.Contains(err.Error(), "duplicate key") {
			writeJSON(w, 409, map[string]string{"error": "este e-mail já possui cadastro"})
			return
		}
		writeJSON(w, 400, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, 201, s)
}
func (h *Handler) login(w http.ResponseWriter, r *http.Request) {
	var c auth.Credentials
	if !decode(w, r, &c) {
		return
	}
	s, err := h.auth.Login(r.Context(), c)
	if err != nil {
		writeJSON(w, 401, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, 200, s)
}
func (h *Handler) getProgress(w http.ResponseWriter, r *http.Request) {
	id, ok := h.userID(w, r)
	if !ok {
		return
	}
	ids, err := h.store.Progress(r.Context(), id, r.PathValue("course"))
	if err != nil {
		writeJSON(w, 500, map[string]string{"error": "não foi possível consultar progresso"})
		return
	}
	writeJSON(w, 200, map[string][]string{"lesson_ids": ids})
}
func (h *Handler) saveProgress(w http.ResponseWriter, r *http.Request) {
	id, ok := h.userID(w, r)
	if !ok {
		return
	}
	var in struct {
		LessonIDs []string `json:"lesson_ids"`
	}
	if !decode(w, r, &in) {
		return
	}
	if len(in.LessonIDs) > 100 {
		writeJSON(w, 400, map[string]string{"error": "progresso inválido"})
		return
	}
	if err := h.store.SaveProgress(r.Context(), id, r.PathValue("course"), in.LessonIDs); err != nil {
		writeJSON(w, 500, map[string]string{"error": "não foi possível salvar progresso"})
		return
	}
	writeJSON(w, 200, map[string][]string{"lesson_ids": in.LessonIDs})
}
func (h *Handler) userID(w http.ResponseWriter, r *http.Request) (string, bool) {
	header := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	id, err := h.auth.Authenticate(header)
	if err != nil {
		writeJSON(w, 401, map[string]string{"error": "sessão inválida; entre novamente"})
		return "", false
	}
	return id, true
}
func decode(w http.ResponseWriter, r *http.Request, dst any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 16*1024)
	if json.NewDecoder(r.Body).Decode(dst) != nil {
		writeJSON(w, 400, map[string]string{"error": "corpo JSON inválido"})
		return false
	}
	return true
}
func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
func cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

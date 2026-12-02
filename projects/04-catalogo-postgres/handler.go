package catalog

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
)

func NewHandler(repository Repository) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	mux.HandleFunc("GET /products", func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "TODO: listar produtos", http.StatusNotImplemented)
	})
	mux.HandleFunc("POST /products", func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "TODO: criar produto", http.StatusNotImplemented)
	})
	mux.HandleFunc("GET /products/{id}", func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "TODO: buscar produto", http.StatusNotImplemented)
	})
	return mux
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

var _ = errors.Is
var _ = strconv.Atoi

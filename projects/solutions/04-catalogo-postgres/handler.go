package catalog

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strconv"
)

func NewHandler(repository Repository) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	mux.HandleFunc("GET /products", func(w http.ResponseWriter, r *http.Request) {
		products, err := repository.List(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "não foi possível listar produtos")
			return
		}
		writeJSON(w, http.StatusOK, products)
	})
	mux.HandleFunc("POST /products", func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
		decoder := json.NewDecoder(r.Body)
		decoder.DisallowUnknownFields()
		var product Product
		if err := decoder.Decode(&product); err != nil {
			writeError(w, http.StatusBadRequest, "JSON inválido")
			return
		}
		if err := decoder.Decode(&struct{}{}); err != io.EOF {
			writeError(w, http.StatusBadRequest, "envie um único objeto JSON")
			return
		}
		if err := product.Validate(); err != nil {
			writeError(w, http.StatusUnprocessableEntity, err.Error())
			return
		}
		created, err := repository.Create(r.Context(), product)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "não foi possível criar produto")
			return
		}
		writeJSON(w, http.StatusCreated, created)
	})
	mux.HandleFunc("GET /products/{id}", func(w http.ResponseWriter, r *http.Request) {
		id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
		if err != nil || id < 1 {
			writeError(w, http.StatusBadRequest, "ID inválido")
			return
		}
		product, err := repository.Get(r.Context(), id)
		if errors.Is(err, ErrNotFound) {
			writeError(w, http.StatusNotFound, "produto não encontrado")
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "não foi possível buscar produto")
			return
		}
		writeJSON(w, http.StatusOK, product)
	})
	return mux
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

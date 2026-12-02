package shortener

import (
	"errors"
	"fmt"
	"net/http"
	"sync"
)

var ErrNotFound = errors.New("código não encontrado")

type Store interface {
	Save(code, target string) error
	Find(code string) (string, bool)
}

type MemoryStore struct {
	mu   sync.RWMutex
	data map[string]string
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{data: make(map[string]string)}
}

func (m *MemoryStore) Save(code, target string) error {
	// TODO: grave o valor com segurança para acesso concorrente.
	return nil
}

func (m *MemoryStore) Find(code string) (string, bool) {
	// TODO: procure e retorne o valor sem corrida de dados.
	return "", false
}

func NewHandler(store Store) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = fmt.Fprintln(w, "ok")
	})
	mux.HandleFunc("POST /shorten", func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "TODO: implemente criação", http.StatusNotImplemented)
	})
	mux.HandleFunc("GET /{code}", func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "TODO: implemente redirect", http.StatusNotImplemented)
	})
	return mux
}

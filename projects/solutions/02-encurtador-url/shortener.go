package shortener

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strconv"
	"strings"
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
	m.mu.Lock()
	defer m.mu.Unlock()
	m.data[code] = target
	return nil
}

func (m *MemoryStore) Find(code string) (string, bool) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	target, ok := m.data[code]
	return target, ok
}

type service struct {
	store Store
	mu    sync.Mutex
	next  uint64
}

func NewHandler(store Store) http.Handler {
	s := &service{store: store}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = fmt.Fprintln(w, "ok")
	})
	mux.HandleFunc("POST /shorten", s.shorten)
	mux.HandleFunc("GET /{code}", s.redirect)
	return mux
}

func (s *service) shorten(w http.ResponseWriter, r *http.Request) {
	var input struct {
		URL string `json:"url"`
	}
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&input); err != nil {
		http.Error(w, "JSON inválido", http.StatusBadRequest)
		return
	}
	parsed, err := url.ParseRequestURI(input.URL)
	if err != nil || parsed.Host == "" || (parsed.Scheme != "http" && parsed.Scheme != "https") {
		http.Error(w, "informe uma URL absoluta HTTP ou HTTPS", http.StatusUnprocessableEntity)
		return
	}

	s.mu.Lock()
	s.next++
	code := strconv.FormatUint(s.next, 36)
	s.mu.Unlock()
	if err := s.store.Save(code, parsed.String()); err != nil {
		http.Error(w, "não foi possível salvar a URL", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	_ = json.NewEncoder(w).Encode(struct {
		Code string `json:"code"`
	}{Code: code})
}

func (s *service) redirect(w http.ResponseWriter, r *http.Request) {
	code := strings.TrimSpace(r.PathValue("code"))
	target, ok := s.store.Find(code)
	if !ok {
		http.Error(w, fmt.Errorf("%w: %s", ErrNotFound, code).Error(), http.StatusNotFound)
		return
	}
	http.Redirect(w, r, target, http.StatusFound)
}

package catalog

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

type fakeRepository struct {
	products []Product
	getErr   error
}

func (f *fakeRepository) List(context.Context) ([]Product, error) { return f.products, nil }
func (f *fakeRepository) Create(_ context.Context, product Product) (Product, error) {
	product.ID = 1
	f.products = append(f.products, product)
	return product, nil
}
func (f *fakeRepository) Get(_ context.Context, id int64) (Product, error) {
	if f.getErr != nil {
		return Product{}, f.getErr
	}
	for _, product := range f.products {
		if product.ID == id {
			return product, nil
		}
	}
	return Product{}, ErrNotFound
}

func TestProductValidation(t *testing.T) {
	tests := []struct {
		name string
		item Product
		want bool
	}{
		{name: "valid", item: Product{Name: "Teclado", PriceCents: 100}},
		{name: "blank name", item: Product{Name: " ", PriceCents: 100}, want: true},
		{name: "zero price", item: Product{Name: "Teclado", PriceCents: 0}, want: true},
		{name: "negative price", item: Product{Name: "Teclado", PriceCents: -1}, want: true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.item.Validate()
			if (err != nil) != tt.want {
				t.Fatalf("Validate() error = %v, wantErr %v", err, tt.want)
			}
			if tt.want && !errors.Is(err, ErrInvalidProduct) {
				t.Fatalf("Validate() error = %v, want ErrInvalidProduct", err)
			}
		})
	}
}

func TestHandlerCreatesAndListsProducts(t *testing.T) {
	repository := &fakeRepository{}
	handler := NewHandler(repository)
	created := httptest.NewRecorder()
	handler.ServeHTTP(created, httptest.NewRequest(http.MethodPost, "/products", strings.NewReader(`{"name":"Teclado","price_cents":12990}`)))
	if created.Code != http.StatusCreated || !strings.Contains(created.Body.String(), `"id":1`) {
		t.Fatalf("POST = %d %s, want 201 with created ID", created.Code, created.Body)
	}
	listed := httptest.NewRecorder()
	handler.ServeHTTP(listed, httptest.NewRequest(http.MethodGet, "/products", nil))
	if listed.Code != http.StatusOK || !strings.Contains(listed.Body.String(), `"name":"Teclado"`) {
		t.Fatalf("GET list = %d %s, want created product", listed.Code, listed.Body)
	}
}

func TestHandlerRejectsInvalidProductAndMapsNotFound(t *testing.T) {
	handler := NewHandler(&fakeRepository{})
	invalid := httptest.NewRecorder()
	handler.ServeHTTP(invalid, httptest.NewRequest(http.MethodPost, "/products", strings.NewReader(`{"name":" ","price_cents":20}`)))
	if invalid.Code != http.StatusUnprocessableEntity {
		t.Fatalf("invalid POST status = %d, want 422", invalid.Code)
	}

	missing := httptest.NewRecorder()
	handler.ServeHTTP(missing, httptest.NewRequest(http.MethodGet, "/products/999", nil))
	if missing.Code != http.StatusNotFound {
		t.Fatalf("missing GET status = %d, want 404", missing.Code)
	}
}

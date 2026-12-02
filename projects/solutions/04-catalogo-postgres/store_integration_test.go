package catalog

import (
	"context"
	"os"
	"testing"
	"time"
)

func TestPostgresStoreCRUD(t *testing.T) {
	connectionString := os.Getenv("GOLEARN_TEST_DATABASE_URL")
	if connectionString == "" {
		t.Skip("defina GOLEARN_TEST_DATABASE_URL para habilitar teste de integração")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	store, err := OpenStore(ctx, connectionString)
	if err != nil {
		t.Fatalf("OpenStore() error = %v", err)
	}
	defer store.Close()
	if _, err := store.pool.Exec(ctx, "TRUNCATE TABLE products RESTART IDENTITY"); err != nil {
		t.Fatalf("truncate test table: %v", err)
	}

	created, err := store.Create(ctx, Product{Name: "Teclado", PriceCents: 12990})
	if err != nil {
		t.Fatalf("Create() error = %v", err)
	}
	if created.ID == 0 {
		t.Fatal("Create() returned ID 0")
	}
	found, err := store.Get(ctx, created.ID)
	if err != nil || found != created {
		t.Fatalf("Get() = %+v, %v; want %+v", found, err, created)
	}
	items, err := store.List(ctx)
	if err != nil || len(items) != 1 || items[0] != created {
		t.Fatalf("List() = %+v, %v; want one created product", items, err)
	}
	if _, err := store.Get(ctx, 999999); err != ErrNotFound {
		t.Fatalf("Get(missing) error = %v, want ErrNotFound", err)
	}
}

package catalog

import (
	"context"
	"errors"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ErrInvalidProduct = errors.New("produto inválido")
	ErrNotFound       = errors.New("produto não encontrado")
)

type Product struct {
	ID         int64  `json:"id"`
	Name       string `json:"name"`
	PriceCents int64  `json:"price_cents"`
}

func (p Product) Validate() error {
	// TODO: valide nome e preço.
	return nil
}

type Repository interface {
	List(context.Context) ([]Product, error)
	Create(context.Context, Product) (Product, error)
	Get(context.Context, int64) (Product, error)
}

type Store struct{ pool *pgxpool.Pool }

func OpenStore(ctx context.Context, connectionString string) (*Store, error) {
	// TODO: abra o pool, conecte ao banco e inicialize o schema.
	return nil, errors.New("TODO: conectar ao PostgreSQL")
}

func (s *Store) Close() { s.pool.Close() }

func (s *Store) Migrate(ctx context.Context) error {
	// TODO: crie a tabela products de forma idempotente.
	return nil
}

func (s *Store) List(ctx context.Context) ([]Product, error) {
	// TODO: consulte produtos ordenados e feche rows.
	return nil, nil
}

func (s *Store) Create(ctx context.Context, product Product) (Product, error) {
	// TODO: use parâmetros SQL e retorne o ID gerado.
	return Product{}, nil
}

func (s *Store) Get(ctx context.Context, id int64) (Product, error) {
	// TODO: converta pgx.ErrNoRows em ErrNotFound.
	return Product{}, nil
}

func isBlank(value string) bool { return strings.TrimSpace(value) == "" }

var _ Repository = (*Store)(nil)
var _ = pgx.ErrNoRows

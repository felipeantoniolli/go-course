package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"golearn/backend/internal/domain/user"
	"time"
)

type Store struct{ pool *pgxpool.Pool }

func Open(ctx context.Context, url string) (*Store, error) {
	cfg, err := pgxpool.ParseConfig(url)
	if err != nil {
		return nil, err
	}
	cfg.MaxConns = 10
	cfg.MinConns = 1
	var p *pgxpool.Pool
	for i := 0; i < 30; i++ {
		p, err = pgxpool.NewWithConfig(ctx, cfg)
		if err == nil {
			err = p.Ping(ctx)
			if err == nil {
				return &Store{pool: p}, nil
			}
			p.Close()
		}
		time.Sleep(time.Second)
	}
	return nil, fmt.Errorf("conectando ao PostgreSQL: %w", err)
}
func (s *Store) Close() { s.pool.Close() }
func (s *Store) Migrate(ctx context.Context) error {
	_, err := s.pool.Exec(ctx, `CREATE TABLE IF NOT EXISTS users (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), email TEXT NOT NULL UNIQUE, display_name TEXT NOT NULL, password_hash TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`)
	if err != nil {
		return err
	}
	_, err = s.pool.Exec(ctx, `CREATE TABLE IF NOT EXISTS course_progress (user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, course_id TEXT NOT NULL, lesson_ids JSONB NOT NULL DEFAULT '[]'::jsonb, updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY(user_id,course_id))`)
	return err
}
func (s *Store) Create(ctx context.Context, email, name, hash string) (user.User, error) {
	var u user.User
	err := s.pool.QueryRow(ctx, `INSERT INTO users(email,display_name,password_hash) VALUES($1,$2,$3) RETURNING id::text,email,display_name,created_at`, email, name, hash).Scan(&u.ID, &u.Email, &u.DisplayName, &u.CreatedAt)
	if err != nil {
		return user.User{}, err
	}
	return u, nil
}
func (s *Store) ByEmail(ctx context.Context, email string) (user.User, string, error) {
	var u user.User
	var hash string
	err := s.pool.QueryRow(ctx, `SELECT id::text,email,display_name,created_at,password_hash FROM users WHERE email=$1`, email).Scan(&u.ID, &u.Email, &u.DisplayName, &u.CreatedAt, &hash)
	if err != nil {
		return user.User{}, "", err
	}
	return u, hash, nil
}
func (s *Store) Progress(ctx context.Context, userID, courseID string) ([]string, error) {
	var ids []string
	err := s.pool.QueryRow(ctx, `SELECT COALESCE(lesson_ids,'[]'::jsonb) FROM course_progress WHERE user_id=$1 AND course_id=$2`, userID, courseID).Scan(&ids)
	if errors.Is(err, pgx.ErrNoRows) {
		return []string{}, nil
	}
	return ids, err
}
func (s *Store) SaveProgress(ctx context.Context, userID, courseID string, ids []string) error {
	data, err := json.Marshal(ids)
	if err != nil {
		return err
	}
	_, err = s.pool.Exec(ctx, `INSERT INTO course_progress(user_id,course_id,lesson_ids) VALUES($1,$2,$3::jsonb) ON CONFLICT(user_id,course_id) DO UPDATE SET lesson_ids=EXCLUDED.lesson_ids,updated_at=now()`, userID, courseID, string(data))
	return err
}

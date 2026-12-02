package user

import (
	"context"
	"time"
)

type User struct {
	ID          string    `json:"id"`
	Email       string    `json:"email"`
	DisplayName string    `json:"display_name"`
	CreatedAt   time.Time `json:"created_at"`
}

type Repository interface {
	Create(ctx context.Context, email, displayName, passwordHash string) (User, error)
	ByEmail(ctx context.Context, email string) (User, string, error)
}

package auth

import (
	"context"
	"errors"
	"strings"
	"unicode/utf8"

	"golang.org/x/crypto/bcrypt"
	"golearn/backend/internal/domain/user"
)

type TokenIssuer interface {
	Issue(userID string) (string, error)
	Verify(token string) (string, error)
}
type Service struct {
	users  user.Repository
	tokens TokenIssuer
}
type Session struct {
	User  user.User `json:"user"`
	Token string    `json:"token"`
}
type Credentials struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func New(users user.Repository, tokens TokenIssuer) *Service {
	return &Service{users: users, tokens: tokens}
}
func (s *Service) Register(ctx context.Context, c Credentials) (Session, error) {
	email := strings.ToLower(strings.TrimSpace(c.Email))
	if !strings.Contains(email, "@") || len(email) > 254 {
		return Session{}, errors.New("informe um e-mail válido")
	}
	if utf8.RuneCountInString(c.Password) < 10 || len(c.Password) > 72 {
		return Session{}, errors.New("a senha deve ter de 10 a 72 bytes")
	}
	name := strings.Split(email, "@")[0]
	if len(name) > 80 {
		name = name[:80]
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(c.Password), bcrypt.DefaultCost)
	if err != nil {
		return Session{}, err
	}
	created, err := s.users.Create(ctx, email, name, string(hash))
	if err != nil {
		return Session{}, err
	}
	return s.session(created)
}
func (s *Service) Login(ctx context.Context, c Credentials) (Session, error) {
	email := strings.ToLower(strings.TrimSpace(c.Email))
	found, hash, err := s.users.ByEmail(ctx, email)
	if err != nil {
		return Session{}, errors.New("e-mail ou senha incorretos")
	}
	if bcrypt.CompareHashAndPassword([]byte(hash), []byte(c.Password)) != nil {
		return Session{}, errors.New("e-mail ou senha incorretos")
	}
	return s.session(found)
}
func (s *Service) Authenticate(token string) (string, error) { return s.tokens.Verify(token) }
func (s *Service) session(u user.User) (Session, error) {
	token, err := s.tokens.Issue(u.ID)
	return Session{User: u, Token: token}, err
}

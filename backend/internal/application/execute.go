package application

import (
	"context"
	"errors"
	"golearn/backend/internal/domain"
	"strings"
)

type ExecuteCode struct{ playground domain.Playground }

func NewExecuteCode(p domain.Playground) *ExecuteCode { return &ExecuteCode{playground: p} }
func (u *ExecuteCode) Run(ctx context.Context, code string) (domain.ExecutionResult, error) {
	if strings.TrimSpace(code) == "" {
		return domain.ExecutionResult{}, errors.New("o código não pode estar vazio")
	}
	if len(code) > 64*1024 {
		return domain.ExecutionResult{}, errors.New("o código excede o limite de 64 KB")
	}
	return u.playground.Execute(ctx, code)
}

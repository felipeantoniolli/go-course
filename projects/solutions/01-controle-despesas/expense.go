package expense

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"strings"
)

var ErrInvalidExpense = errors.New("despesa inválida")

type Expense struct {
	Description string `json:"description"`
	AmountCents int64  `json:"amount_cents"`
}

func (e Expense) Validate() error {
	if strings.TrimSpace(e.Description) == "" {
		return fmt.Errorf("descrição: %w", ErrInvalidExpense)
	}
	if e.AmountCents <= 0 {
		return fmt.Errorf("valor em centavos deve ser positivo: %w", ErrInvalidExpense)
	}
	return nil
}

func Total(items []Expense) int64 {
	var total int64
	for _, item := range items {
		total += item.AmountCents
	}
	return total
}

func Encode(w io.Writer, items []Expense) error {
	if err := json.NewEncoder(w).Encode(items); err != nil {
		return fmt.Errorf("codificar despesas: %w", err)
	}
	return nil
}

func Decode(r io.Reader) ([]Expense, error) {
	var items []Expense
	if err := json.NewDecoder(r).Decode(&items); err != nil {
		return nil, fmt.Errorf("decodificar despesas: %w", err)
	}
	if items == nil {
		items = []Expense{}
	}
	return items, nil
}

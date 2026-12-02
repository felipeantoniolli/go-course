package expense

import (
	"errors"
	"io"
)

var ErrInvalidExpense = errors.New("despesa inválida")

type Expense struct {
	Description string `json:"description"`
	AmountCents int64  `json:"amount_cents"`
}

func (e Expense) Validate() error {
	// TODO: valide descrição e valor.
	return nil
}

func Total(items []Expense) int64 {
	// TODO: some os valores sem alterar a fatia.
	return 0
}

func Encode(w io.Writer, items []Expense) error {
	// TODO: codifique a lista JSON no writer e retorne o erro.
	return nil
}

func Decode(r io.Reader) ([]Expense, error) {
	// TODO: decodifique uma lista JSON do reader.
	return nil, nil
}

package workerpool

import (
	"context"
	"errors"
)

var (
	ErrInvalidWorkers = errors.New("workers deve ser maior que zero")
	ErrNilWork        = errors.New("função de trabalho não pode ser nil")
)

func Map(ctx context.Context, workers int, inputs []int, work func(context.Context, int) (int, error)) ([]int, error) {
	// TODO: limite o trabalho concorrente, preserve a ordem e propague cancelamento.
	return nil, nil
}

package workerpool

import (
	"context"
	"errors"
	"fmt"
	"sync"
)

var (
	ErrInvalidWorkers = errors.New("workers deve ser maior que zero")
	ErrNilWork        = errors.New("função de trabalho não pode ser nil")
)

type job struct {
	index int
	value int
}

func Map(ctx context.Context, workers int, inputs []int, work func(context.Context, int) (int, error)) ([]int, error) {
	if workers < 1 {
		return nil, ErrInvalidWorkers
	}
	if work == nil {
		return nil, ErrNilWork
	}
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	if len(inputs) == 0 {
		return []int{}, nil
	}
	if workers > len(inputs) {
		workers = len(inputs)
	}

	workerCtx, cancel := context.WithCancel(ctx)
	defer cancel()
	jobs := make(chan job)
	results := make([]int, len(inputs))
	var group sync.WaitGroup
	var firstError error
	var errorOnce sync.Once

	group.Add(workers)
	for range workers {
		go func() {
			defer group.Done()
			for {
				select {
				case <-workerCtx.Done():
					return
				case current, ok := <-jobs:
					if !ok {
						return
					}
					value, err := work(workerCtx, current.value)
					if err != nil {
						errorOnce.Do(func() {
							firstError = fmt.Errorf("processar item %d: %w", current.index, err)
							cancel()
						})
						return
					}
					results[current.index] = value
				}
			}
		}()
	}

sendJobs:
	for index, value := range inputs {
		select {
		case <-workerCtx.Done():
			break sendJobs
		case jobs <- job{index: index, value: value}:
		}
	}
	close(jobs)
	group.Wait()
	if firstError != nil {
		return nil, firstError
	}
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	return results, nil
}

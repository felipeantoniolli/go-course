package jobs

import (
	"context"
	"errors"
	"sync"
	"time"
)

var (
	ErrInvalidCapacity = errors.New("capacity must be positive")
	ErrInvalidJob      = errors.New("job key and payload are required")
	ErrQueueFull       = errors.New("job queue is full")
	ErrConflict        = errors.New("idempotency key has a different payload")
	ErrClosed          = errors.New("service is shutting down")
	ErrNotFound        = errors.New("job not found")
)

type Job struct {
	ID        string    `json:"id"`
	Payload   string    `json:"payload"`
	Status    string    `json:"status"`
	CreatedAt time.Time `json:"created_at"`
}

type Processor func(context.Context, Job) error

type Service struct {
	mu        sync.RWMutex
	jobs      map[string]Job
	queue     chan Job
	processor Processor
	ctx       context.Context
	cancel    context.CancelFunc
	workers   sync.WaitGroup
	accepting bool
	started   bool
	closed    bool
}

func NewService(capacity int, processor Processor) (*Service, error) {
	if capacity < 1 {
		return nil, ErrInvalidCapacity
	}
	if processor == nil {
		return nil, errors.New("processor is required")
	}
	ctx, cancel := context.WithCancel(context.Background())
	return &Service{jobs: make(map[string]Job), queue: make(chan Job, capacity), processor: processor, ctx: ctx, cancel: cancel, accepting: true}, nil
}

func (s *Service) Start(workerCount int) error {
	if workerCount < 1 {
		return ErrInvalidCapacity
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.started || s.closed {
		return ErrClosed
	}
	s.started = true
	// TODO: inicie workerCount goroutines para consumir a fila.
	return nil
}

func (s *Service) Submit(id, payload string) (Job, bool, error) {
	if id == "" || payload == "" {
		return Job{}, false, ErrInvalidJob
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if !s.accepting {
		return Job{}, false, ErrClosed
	}
	if existing, ok := s.jobs[id]; ok {
		if existing.Payload != payload {
			return Job{}, false, ErrConflict
		}
		return existing, false, nil
	}
	job := Job{ID: id, Payload: payload, Status: "queued", CreatedAt: time.Now().UTC()}
	// TODO: envie sem bloquear, guarde o estado e trate fila cheia.
	return job, true, nil
}

func (s *Service) Get(id string) (Job, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	// TODO: consulte jobs e devolva ErrNotFound quando não existir.
	_ = id
	return Job{}, ErrNotFound
}

func (s *Service) Ready() bool {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.accepting
}

func (s *Service) runWorker() {
	defer s.workers.Done()
	// TODO: leia os jobs da fila, processe e atualize os estados.
}

func (s *Service) updateStatus(id, status string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	// TODO: atualize o estado sem sobrescrever campos do job.
	_, _ = id, status
}

func (s *Service) Shutdown(ctx context.Context) error {
	s.mu.Lock()
	if !s.closed {
		s.accepting = false
		s.closed = true
		// TODO: feche a fila uma única vez para os workers drenarem o buffer.
	}
	started := s.started
	s.mu.Unlock()
	if !started {
		return nil
	}
	done := make(chan struct{})
	go func() { s.workers.Wait(); close(done) }()
	select {
	case <-done:
		s.cancel()
		return nil
	case <-ctx.Done():
		s.cancel()
		return ctx.Err()
	}
}

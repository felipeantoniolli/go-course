package jobs

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestSubmitIsIdempotentAndDetectsConflict(t *testing.T) {
	service, err := NewService(2, func(context.Context, Job) error { return nil })
	if err != nil {
		t.Fatal(err)
	}
	first, created, err := service.Submit("key-1", "payload")
	if err != nil || !created {
		t.Fatalf("first submit = %v, %v, %v", first, created, err)
	}
	retry, created, err := service.Submit("key-1", "payload")
	if err != nil || created || retry.ID != first.ID {
		t.Fatalf("retry = %v, %v, %v", retry, created, err)
	}
	if _, _, err := service.Submit("key-1", "different"); !errors.Is(err, ErrConflict) {
		t.Fatalf("conflict error = %v", err)
	}
}

func TestQueueIsBoundedAndShutdownStopsAdmission(t *testing.T) {
	started := make(chan struct{}, 1)
	release := make(chan struct{})
	service, err := NewService(1, func(ctx context.Context, _ Job) error {
		started <- struct{}{}
		select {
		case <-release:
			return nil
		case <-ctx.Done():
			return ctx.Err()
		}
	})
	if err != nil {
		t.Fatal(err)
	}
	if err := service.Start(1); err != nil {
		t.Fatal(err)
	}
	if _, _, err := service.Submit("one", "payload"); err != nil {
		t.Fatal(err)
	}
	select {
	case <-started:
	case <-time.After(time.Second):
		t.Fatal("worker did not start")
	}
	if _, _, err := service.Submit("two", "payload"); err != nil {
		t.Fatal(err)
	}
	if _, _, err := service.Submit("three", "payload"); !errors.Is(err, ErrQueueFull) {
		t.Fatalf("full queue error = %v", err)
	}

	shutdown := make(chan error, 1)
	go func() {
		ctx, cancel := context.WithTimeout(context.Background(), time.Second)
		defer cancel()
		shutdown <- service.Shutdown(ctx)
	}()
	deadline := time.Now().Add(time.Second)
	for service.Ready() && time.Now().Before(deadline) {
		time.Sleep(time.Millisecond)
	}
	if service.Ready() {
		t.Fatal("service stayed ready during shutdown")
	}
	if _, _, err := service.Submit("late", "payload"); !errors.Is(err, ErrClosed) {
		t.Fatalf("late submit error = %v", err)
	}
	close(release)
	select {
	case err := <-shutdown:
		if err != nil {
			t.Fatalf("Shutdown() error = %v", err)
		}
	case <-time.After(time.Second):
		t.Fatal("shutdown did not drain queued work")
	}
}

func TestWorkerRecordsProcessorFailure(t *testing.T) {
	service, err := NewService(1, func(context.Context, Job) error { return errors.New("temporary failure") })
	if err != nil {
		t.Fatal(err)
	}
	if err := service.Start(1); err != nil {
		t.Fatal(err)
	}
	if _, _, err := service.Submit("failed", "payload"); err != nil {
		t.Fatal(err)
	}
	deadline := time.Now().Add(time.Second)
	for time.Now().Before(deadline) {
		job, err := service.Get("failed")
		if err == nil && job.Status == "failed" {
			break
		}
		time.Sleep(time.Millisecond)
	}
	job, err := service.Get("failed")
	if err != nil || job.Status != "failed" {
		t.Fatalf("job = %+v, %v; want failed", job, err)
	}
	ctx, cancel := context.WithTimeout(context.Background(), time.Second)
	defer cancel()
	if err := service.Shutdown(ctx); err != nil {
		t.Fatal(err)
	}
}

func TestRejectsInvalidConfigurationAndUnknownJob(t *testing.T) {
	if _, err := NewService(0, func(context.Context, Job) error { return nil }); !errors.Is(err, ErrInvalidCapacity) {
		t.Fatalf("capacity error = %v", err)
	}
	service, err := NewService(1, func(context.Context, Job) error { return nil })
	if err != nil {
		t.Fatal(err)
	}
	if _, err := service.Get("missing"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("missing error = %v", err)
	}
	if _, _, err := service.Submit("", "payload"); !errors.Is(err, ErrInvalidJob) {
		t.Fatalf("invalid job error = %v", err)
	}
}

package workerpool

import (
	"context"
	"errors"
	"reflect"
	"sync/atomic"
	"testing"
	"time"
)

func TestMapPreservesInputOrder(t *testing.T) {
	got, err := Map(context.Background(), 3, []int{1, 2, 3}, func(_ context.Context, value int) (int, error) {
		return value * 2, nil
	})
	if err != nil {
		t.Fatalf("Map() error = %v", err)
	}
	if want := []int{2, 4, 6}; !reflect.DeepEqual(got, want) {
		t.Fatalf("Map() = %v, want %v", got, want)
	}
}

func TestMapRejectsInvalidArguments(t *testing.T) {
	if _, err := Map(context.Background(), 0, []int{1}, func(context.Context, int) (int, error) { return 1, nil }); !errors.Is(err, ErrInvalidWorkers) {
		t.Fatalf("zero workers error = %v, want ErrInvalidWorkers", err)
	}
	if _, err := Map(context.Background(), 1, []int{1}, nil); !errors.Is(err, ErrNilWork) {
		t.Fatalf("nil work error = %v, want ErrNilWork", err)
	}
}

func TestMapReturnsEmptyResultForEmptyInput(t *testing.T) {
	got, err := Map(context.Background(), 2, nil, func(_ context.Context, value int) (int, error) { return value, nil })
	if err != nil || len(got) != 0 {
		t.Fatalf("Map(empty) = %v, %v; want empty result and nil error", got, err)
	}
}

func TestMapWrapsWorkError(t *testing.T) {
	wantErr := errors.New("falha do worker")
	_, err := Map(context.Background(), 2, []int{1}, func(context.Context, int) (int, error) { return 0, wantErr })
	if !errors.Is(err, wantErr) {
		t.Fatalf("Map() error = %v, want wrapped work error", err)
	}
}

func TestMapHonorsContextCancellation(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	_, err := Map(ctx, 2, []int{1, 2}, func(context.Context, int) (int, error) {
		t.Fatal("work must not run after context is canceled")
		return 0, nil
	})
	if !errors.Is(err, context.Canceled) {
		t.Fatalf("Map() error = %v, want context.Canceled", err)
	}
}

func TestMapDoesNotExceedWorkerLimit(t *testing.T) {
	const workers = 2
	inputs := []int{0, 1, 2, 3, 4, 5}
	started := make(chan struct{}, len(inputs))
	release := make(chan struct{})
	defer close(release)
	var active atomic.Int32
	var peak atomic.Int32
	done := make(chan error, 1)

	go func() {
		_, err := Map(context.Background(), workers, inputs, func(_ context.Context, value int) (int, error) {
			current := active.Add(1)
			for previous := peak.Load(); current > previous; previous = peak.Load() {
				if peak.CompareAndSwap(previous, current) {
					break
				}
			}
			started <- struct{}{}
			<-release
			active.Add(-1)
			return value, nil
		})
		done <- err
	}()

	for i := 0; i < workers; i++ {
		select {
		case <-started:
		case err := <-done:
			t.Fatalf("Map returned before starting workers: %v", err)
		case <-time.After(time.Second):
			t.Fatal("timed out waiting for workers")
		}
	}
	select {
	case <-started:
		t.Fatal("Map started more concurrent work than the worker limit")
	case err := <-done:
		t.Fatalf("Map returned while work was blocked: %v", err)
	case <-time.After(25 * time.Millisecond):
	}

	for completed := 1; completed <= len(inputs)-workers; completed++ {
		release <- struct{}{}
		select {
		case <-started:
		case err := <-done:
			t.Fatalf("Map ended before all inputs were dispatched: %v", err)
		case <-time.After(time.Second):
			t.Fatal("timed out waiting for the next worker task")
		}
	}
	for i := 0; i < workers; i++ {
		release <- struct{}{}
	}
	select {
	case err := <-done:
		if err != nil {
			t.Fatalf("Map() error = %v", err)
		}
	case <-time.After(time.Second):
		t.Fatal("timed out waiting for Map to finish")
	}
	if got := peak.Load(); got > workers {
		t.Fatalf("peak concurrency = %d, want at most %d", got, workers)
	}
}

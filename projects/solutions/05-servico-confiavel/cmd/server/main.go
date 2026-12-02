package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"golearn.dev/servico-confiavel/internal/httpapi"
	"golearn.dev/servico-confiavel/internal/jobs"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	service, err := jobs.NewService(100, func(ctx context.Context, job jobs.Job) error {
		select {
		case <-time.After(50 * time.Millisecond):
			logger.Info("job processed", "job_id", job.ID)
			return nil
		case <-ctx.Done():
			return ctx.Err()
		}
	})
	if err != nil {
		logger.Error("create service", "error", err)
		os.Exit(1)
	}
	if err := service.Start(4); err != nil {
		logger.Error("start workers", "error", err)
		os.Exit(1)
	}

	server := &http.Server{Addr: ":8080", Handler: httpapi.New(service), ReadHeaderTimeout: 5 * time.Second, IdleTimeout: 60 * time.Second}
	serverErrors := make(chan error, 1)
	go func() {
		logger.Info("server listening", "addr", server.Addr)
		serverErrors <- server.ListenAndServe()
	}()

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	select {
	case <-ctx.Done():
	case err := <-serverErrors:
		if !errors.Is(err, http.ErrServerClosed) {
			logger.Error("server stopped", "error", err)
		}
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := server.Shutdown(shutdownCtx); err != nil {
		logger.Error("http shutdown", "error", err)
	}
	if err := service.Shutdown(shutdownCtx); err != nil {
		logger.Error("worker shutdown", "error", err)
	}
}

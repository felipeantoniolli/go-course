package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"golearn.dev/catalogo-postgres"
)

func main() {
	connectionString := os.Getenv("DATABASE_URL")
	if connectionString == "" {
		log.Fatal("DATABASE_URL é obrigatória")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	store, err := catalog.OpenStore(ctx, connectionString)
	cancel()
	if err != nil {
		log.Fatal(err)
	}
	defer store.Close()

	server := &http.Server{Addr: ":8080", Handler: catalog.NewHandler(store), ReadHeaderTimeout: 5 * time.Second}
	shutdown, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	go func() {
		<-shutdown.Done()
		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		if err := server.Shutdown(ctx); err != nil {
			log.Printf("shutdown: %v", err)
		}
	}()
	log.Printf("API ouvindo em %s", server.Addr)
	if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		log.Fatal(err)
	}
}

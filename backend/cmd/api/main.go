package main

import (
	"context"
	"golearn/backend/internal/application"
	"golearn/backend/internal/application/auth"
	"golearn/backend/internal/infrastructure/playground"
	"golearn/backend/internal/infrastructure/postgres"
	"golearn/backend/internal/infrastructure/token"
	httpapi "golearn/backend/internal/interfaces/http"
	"log"
	"net"
	"net/http"
	"net/url"
	"os"
	"time"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 35*time.Second)
	defer cancel()
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = databaseURL()
	}
	secret := os.Getenv("JWT_SECRET")
	if len(secret) < 32 {
		log.Fatal("JWT_SECRET deve ter ao menos 32 caracteres")
	}
	store, err := postgres.Open(ctx, dbURL)
	if err != nil {
		log.Fatal(err)
	}
	defer store.Close()
	if err = store.Migrate(ctx); err != nil {
		log.Fatalf("inicializando banco: %v", err)
	}
	endpoint := os.Getenv("GO_PLAYGROUND_URL")
	if endpoint == "" {
		endpoint = "https://play.golang.org/compile"
	}
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	issuer := token.New(secret, 7*24*time.Hour)
	handler := httpapi.NewHandler(application.NewExecuteCode(playground.NewClient(endpoint)), auth.New(store, issuer), store)
	server := &http.Server{Addr: ":" + port, Handler: handler.Routes(), ReadHeaderTimeout: 5 * time.Second, WriteTimeout: 15 * time.Second, IdleTimeout: 60 * time.Second}
	log.Printf("GoLearn API escutando em :%s", port)
	log.Fatal(server.ListenAndServe())
}

func databaseURL() string {
	port := os.Getenv("DB_PORT")
	if port == "" {
		port = "5432"
	}
	user := os.Getenv("POSTGRES_USER")
	password := os.Getenv("POSTGRES_PASSWORD")
	database := os.Getenv("POSTGRES_DB")
	host := os.Getenv("DB_HOST")
	if user == "" || password == "" || database == "" || host == "" {
		log.Fatal("configure DATABASE_URL ou DB_HOST, POSTGRES_USER, POSTGRES_PASSWORD e POSTGRES_DB")
	}
	u := &url.URL{Scheme: "postgres", User: url.UserPassword(user, password), Host: net.JoinHostPort(host, port), Path: "/" + database}
	query := u.Query()
	query.Set("sslmode", "disable")
	u.RawQuery = query.Encode()
	return u.String()
}

# Projeto 4 — Catálogo HTTP com PostgreSQL

Implemente uma API pequena com persistência real. A suíte contém testes unitários com repositório fake e testes de integração que usam PostgreSQL pelo Docker Compose.

## Contrato HTTP

- `GET /health` responde 200.
- `GET /products` responde com uma lista JSON ordenada por ID.
- `POST /products` recebe `{"name":"Teclado","price_cents":12990}` e retorna 201 com o produto criado.
- `GET /products/{id}` retorna o produto ou 404.
- Nome vazio e preço menor/igual a zero são rejeitados com 422; JSON inválido com 400.
- O SQL deve usar parâmetros, nunca concatenar entrada do usuário.
- A API inicializa o schema de forma idempotente e fecha o pool ao encerrar.

## Testes locais

```sh
go test ./...
go vet ./...
```

Os testes de integração ficam ignorados quando `GOLEARN_TEST_DATABASE_URL` não está definido. Para rodá-los contra o PostgreSQL isolado do Compose:

```sh
docker compose --profile test run --rm tests
```

## Executar o serviço depois de completar os TODOs

```sh
docker compose up --build -d
docker compose ps
docker compose logs -f api
docker compose down
```

A imagem executa `go test` e `go vet` antes de compilar o binário; o container roda sem root, publica 8085 no host por padrão (altere `APP_PORT` se necessário) e tem healthcheck. O Compose espera o banco ficar saudável antes de iniciar a API. Os dados do banco de treinamento são descartados quando o container do banco é removido.

## Roteiro de implementação

1. Rode `go test ./...` e leia os casos unitários.
2. Implemente validação, migração idempotente e operações do repositório.
3. Implemente handlers e verifique status, cabeçalhos e JSON.
4. Rode a suíte de integração com o serviço `tests` do Compose.
5. Construa e verifique a aplicação pelo healthcheck.
6. Adicione um teste para nome muito longo e confirme rollback/atomicidade se ampliar o domínio.

# Projeto 2 — Serviço encurtador de URLs

Implemente uma API HTTP com armazenamento em memória. Os testes exercitam handlers reais com `httptest` e acesso concorrente. O starter deve compilar, mas falhar nos testes até você implementar os TODOs.

## Contrato

- `POST /shorten` recebe `{"url":"https://example.com/path"}` e responde 201 com `{"code":"..."}`.
- Aceite somente URLs absolutas HTTP ou HTTPS com host.
- `GET /{code}` redireciona com 302 para a URL salva; código desconhecido responde 404.
- JSON inválido responde 400 e URL inválida responde 422.
- `MemoryStore` deve ser seguro para acesso concorrente.
- Não use rede externa nos testes. Preserve os métodos públicos já definidos.
- O armazenamento é volátil e reiniciar o serviço apaga os códigos; persistência em banco é uma extensão posterior.

## Executar

```sh
go test ./...
go test -race ./...
go test -cover ./...
go vet ./...
docker compose up --build -d
```

Depois de completar os TODOs, o servidor local escuta na porta 8080. `GET /health` verifica a saúde, `POST /shorten` cria um código e `GET /{code}` redireciona. O Dockerfile roda testes e `go vet` antes de compilar o binário estático; o processo final é executado sem root e tem healthcheck. O Compose publica a porta 8080.

## Roteiro

1. Leia os testes e rode a suíte para ver o ponto de partida.
2. Implemente o armazenamento com `sync.RWMutex`.
3. Implemente validação, handlers, códigos e redirecionamento.
4. Adicione um teste para URL HTTPS e outro para erro do armazenamento, se alterar a interface.
5. Rode a suíte normal e o race detector.
6. Construa e execute a imagem com Compose; confira o healthcheck antes de encerrar com `docker compose down`.

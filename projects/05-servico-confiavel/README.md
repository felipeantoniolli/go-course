# Projeto 5 — API de jobs confiável

Implemente uma API HTTP de jobs assíncronos com fila limitada, idempotência, estados observáveis e encerramento gracioso. Este projeto junta arquitetura, concorrência, contratos HTTP, sobrecarga e operação de serviço.

## Requisitos

- `POST /jobs` exige `Idempotency-Key`, valida JSON e limita o corpo a 1 MiB.
- Repetir a mesma chave e payload devolve o mesmo job; reutilizar a chave com outro payload retorna conflito.
- A fila é limitada. Quando cheia, devolva `503 Service Unavailable` e `Retry-After` em vez de aceitar trabalho sem limite.
- `GET /jobs/{id}` retorna o estado; `GET /readyz` deixa de aceitar tráfego durante o shutdown.
- Workers recebem `context.Context`, atualizam estado sob sincronização e respeitam cancelamento.
- `Shutdown(ctx)` para novas submissões, drena trabalho aceito dentro do prazo e propaga cancelamento quando o prazo expira.
- Preserve erros internos para logs e traduza falhas em respostas HTTP sem expor detalhes internos.

## Executar e validar

```sh
go test ./...
go test -race ./...
go test -cover ./...
go vet ./...
go run ./cmd/server
```

## Roteiro de implementação

1. Rode os testes do starter e agrupe falhas por contrato.
2. Implemente fila limitada e idempotência antes de iniciar workers.
3. Escreva os estados de job e teste concorrência com `-race`.
4. Conecte contratos HTTP com `httptest`; não abra porta em teste unitário.
5. Implemente readiness e shutdown e confirme que o deadline encerra o processo.
6. Faça uma revisão final de capacidade, limites do body, logs, timeouts e códigos HTTP.

O processador de exemplo só simula trabalho com uma pequena espera. Em produção, substitua-o por um handler de domínio e use uma fila durável se jobs não puderem ser perdidos em reinicializações.

O histórico deste exercício fica em memória e não tem política de retenção; isso é uma limitação deliberada para a etapa de revisão. Antes de produção, decida persistência, retenção/expurgo, recuperação após falha e comportamento para jobs que excedem o prazo.

## Container local

O Dockerfile compila um binário estático e executa como usuário não root. O Compose usa filesystem somente leitura, remove capabilities e reserva 15 segundos para shutdown gracioso.

```sh
docker compose up --build -d
curl -i http://localhost:8081/readyz
docker compose down
```

Para criar um job, envie `POST /jobs` com header `Idempotency-Key` e JSON `{"payload":"send-email"}`.

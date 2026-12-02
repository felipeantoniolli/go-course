# Projeto 3 — Worker pool cancelável

Implemente `Map` para aplicar uma função a vários valores com limite de concorrência, preservando a ordem de entrada. Os testes cobrem erros, entrada vazia, cancelamento e argumentos inválidos.

## Contrato

- `workers` precisa ser maior que zero e `work` não pode ser nil.
- Não inicie mais goroutines de trabalho do que o limite informado.
- Preserve a ordem dos resultados, mesmo que os trabalhos terminem em outra ordem.
- Propague cancelamento via `context.Context`, peça que `work` respeite esse contexto e aguarde as goroutines iniciadas.
- Ao falhar, retorne erro com contexto e não devolva resultados parciais como sucesso.

## Executar

```sh
go test ./...
go test -race ./...
go test -cover ./...
go vet ./...
```

## Roteiro

1. Leia `workerpool_test.go` e execute os casos que falham no starter.
2. Desenhe o fluxo de tarefas e resultados antes de iniciar goroutines.
3. Implemente cancelamento, coleta de erro e sincronização.
4. Use o race detector para conferir estado compartilhado.
5. Adicione teste que demonstre o limite máximo de trabalhos simultâneos.

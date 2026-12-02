# Projeto 1 — Controle de despesas

Implemente o pacote `expense` e o comando em `cmd/expenses` sem alterar os contratos públicos. Os testes descrevem o comportamento esperado; no início, alguns falham de propósito.

## Requisitos

- Rejeite descrições vazias ou compostas apenas por espaços.
- Rejeite valores em centavos menores ou iguais a zero. Use inteiros para dinheiro.
- Calcule o total sem alterar a lista recebida.
- Codifique e decodifique listas JSON usando `io.Writer` e `io.Reader`.
- Retorne erros úteis e nunca ignore erros de codificação/decodificação.
- Preserve a distinção entre JSON inválido e uma lista vazia válida.
- O comando lê JSON da entrada padrão e imprime o total em unidades monetárias com duas casas decimais.

## Executar

```sh
go test ./...
go test -cover ./...
go vet ./...
printf '[{"description":"Livro","amount_cents":4590}]' | go run ./cmd/expenses
```

## Roteiro

1. Execute os testes e leia cada falha como requisito.
2. Implemente `Validate`, `Total`, `Encode` e `Decode`.
3. Adicione ao menos um caso de borda próprio.
4. Rode formatador, suíte e vet antes de considerar concluído.

## Critérios de conclusão

Todos os testes passam; validação, cálculo e serialização são funções do pacote sem dependência de terminal ou filesystem; erros mantêm contexto suficiente para diagnóstico.

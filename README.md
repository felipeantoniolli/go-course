# GoLearn

Plataforma de aprendizagem de programação em português, começando por Go. O projeto inclui frontend React/TypeScript com Tailwind CSS e shadcn/ui, API Go em camadas, PostgreSQL e execução de código encaminhada ao Go Playground oficial.

## Subir tudo com Docker

Requisitos: Docker Desktop com Docker Compose.

Na raiz do repositório:

```powershell
docker compose up --build -d
```

Depois abra <http://localhost:3001>. O Compose cria três serviços:

- `web`: site React servido pelo Nginx e proxy `/api` para a API.
- `api`: API Go; cria/atualiza as tabelas no início.
- `db`: PostgreSQL 17 com volume `postgres_data`, para preservar contas e progresso ao reiniciar containers.

## Trilha de Go e projetos finais

A plataforma organiza 118 exercícios em dois caminhos selecionáveis na interface:

- **Do zero à prática profissional:** 96 exercícios em 26 módulos (estimativa somada: 30h16), de sintaxe e tipos até arquitetura, serviços HTTP, concorrência, bibliotecas, operação em produção e decisões de engenharia sênior. Inclui CSV, templates, ZIP, URL, segurança, fuzzing, benchmarks/pprof, traces, cgo/unsafe, build tags, pgx, Redis, chi, Cobra, Testify, gRPC, Kafka e OpenTelemetry.
- **Já programo:** 22 exercícios em cinco módulos (estimativa somada: 4h58) para onboarding em código Go existente: `:=` versus `=`, imports e dependências com `go get`, conversões explícitas, loops `for`/`range`, erros, testes, APIs HTTP, concorrência, configuração e entrega. O roteiro de consulta organiza uma sessão de três horas em um repositório real; os exercícios e a sessão podem ser combinados conforme o contexto do time.

O caminho do zero progride de sintaxe e controle de fluxo para coleções e tipos, depois funções, interfaces e erros, semântica de memória, testes e I/O, serviços e concorrência, aplicações da biblioteca padrão, arquitetura, especializações, produção, CI/CD, Kubernetes e decisões sênior sobre SLO, capacidade, backpressure, compatibilidade e incidentes. No caminho rápido, o aluno primeiro mapeia um repositório, depois pratica os idioms que mudam o código, testa uma API, conecta serviços e fecha com configuração e revisão de mudanças.

As soluções dos exercícios do editor são enviadas ao compilador Go e comparadas com a saída esperada. Para bibliotecas externas, cada aula inclui comando de instalação/geração, um exemplo de integração local e observações de operação; esses exemplos locais são pontos de partida e usam dependências que não são instaladas pelo playground. A trilha avançada prioriza bibliotecas e tópicos especializados comuns em serviços, sem pretender catalogar todo pacote da biblioteca padrão ou substituir a documentação de cada dependência.

Cada um dos 31 módulos informa sua etapa, pré-requisitos, resultados de aprendizagem e links oficiais para tutoriais e documentação do Go. O carregamento do currículo verifica que todos os módulos têm esse mapa, que os links são HTTPS em `go.dev` ou `pkg.go.dev`, e que pré-requisitos internos aparecem antes da etapa que depende deles.

No fim, a seção **Projetos finais** oferece cinco starters baixáveis com testes Go de verdade:

- Controle de despesas (após testes/JSON/I/O): validação, valores em centavos, JSON, CLI e testes de unidade.
- Encurtador de URLs (após HTTP/concorrência segura): API HTTP, `httptest`, validação, armazenamento concorrente e race detector.
- Worker pool (após goroutines/cancelamento): limite de concorrência, ordem dos resultados, cancelamento e propagação de erros.
- Catálogo HTTP (após biblioteca padrão/serviços de produção): API com PostgreSQL, migração, constraints e testes de integração pelo Compose.
- API de jobs confiável (após Kubernetes e decisões sênior): fila limitada, idempotência, estados concorrentes, backpressure, readiness e shutdown com prazo.

As soluções de referência passam nos exemplos do editor. Cada starter de projeto é intencionalmente incompleto; suas suítes precisam falhar até que os requisitos sejam implementados.

Extraia o ZIP, entre na pasta do projeto e execute:

```sh
go test ./...
go test -race ./...
go test -cover ./...
go vet ./...
```

Os starters têm implementações incompletas por intenção: os testes mostram o que precisa ser feito. O código de referência usado para validar as suítes está em `projects/solutions/`.

Para verificar todas as soluções de exemplo do editor contra o compilador e a saída esperada, suba a plataforma em Docker e rode na raiz:

```sh
npm run verify:course
```

O cadastro e o login agora são reais: as senhas são armazenadas como hash bcrypt e a API emite tokens com validade de 7 dias. O progresso do curso fica associado à conta no banco.

Comandos úteis:

```powershell
docker compose ps
docker compose logs -f api
docker compose logs -f db
docker compose down
```

`docker compose down` para e remove os containers, mas mantém os dados no volume. Para apagar também o banco local e todas as contas/progressos, use `docker compose down -v`.

As credenciais padrão do banco e o segredo de token são adequados somente para desenvolvimento local. Para personalizar, copie `.env.example` para `.env` antes de iniciar e troque `POSTGRES_PASSWORD` e `JWT_SECRET` por valores fortes. Não publique esses valores nem reutilize os padrões em produção.

## Rodar frontend/API fora do Docker

O fluxo completo de autenticação requer PostgreSQL, então use Docker Compose para a experiência integrada. O editor e o proxy ao compilador Go dependem da API e de acesso à internet.

## API

- `GET /api/v1/health`
- `POST /api/v1/auth/register` e `POST /api/v1/auth/login` — JSON `{ "email": "...", "password": "..." }`
- `GET /api/v1/progress/{course}` e `PUT /api/v1/progress/{course}` — requer `Authorization: Bearer <token>`
- `POST /api/v1/playground/execute` — JSON `{ "code": "package main..." }`

## Arquitetura e execução de Go

O backend separa `domain`, `application`, `infrastructure` e `interfaces`. A API usa PostgreSQL via pgx e encaminha a execução de código para `https://play.golang.org/compile`; ela não executa código arbitrário dentro do container da API. O Go Playground roda os programas em sandbox, tem limites de recursos e solicita que serviços clientes usem um User-Agent identificável e entrem em contato antes do uso público. Antes de lançar o site, substitua o contato de exemplo do User-Agent, contate a equipe do Playground e avalie limites de requisição. Consulte [Go Playground](https://go.dev/play/).

Os espaços publicitários continuam como placeholders visuais; nenhuma rede de anúncios recebe dados ainda.


import type { Lesson, Module } from '../domain/course'

const lesson = (item: Omit<Lesson, 'track'>): Lesson => ({ ...item, track: 'advanced' })

// Os exemplos do playground usam apenas a biblioteca padrão. Cada aula explica
// o uso real da dependência no projeto e aponta para a documentação do pacote.
const lessons: Lesson[] = [
  lesson({
    id: 'ecosystem-pgx', title: 'PostgreSQL com pgx', duration: '24 min',
    description: 'Escolha pgx quando precisar de recursos específicos do PostgreSQL e pool explícito.',
    explanation: 'pgx é um driver e toolkit PostgreSQL idiomático. Instale com `go get github.com/jackc/pgx/v5`, crie um `pgxpool.Pool` com `pgxpool.New(ctx, url)`, valide a conexão com `Ping`, injete o pool nos repositórios e feche-o no encerramento. Use `Query(ctx, sql, args...)`, percorra `rows` e feche as linhas; para transações, `Begin` e `defer tx.Rollback()` são o padrão defensivo. Não concatene valores SQL. Mantenha `database/sql` quando portabilidade entre drivers for requisito real.',
    prompt: 'Escolha a opção indicada para um serviço que depende de recursos PostgreSQL e imprima pgx.',
    hint: 'A resposta esperada é o toolkit com suporte direto ao PostgreSQL.', expectedOutput: 'pgx',
    localGuide: {"packageName":"pgx v5 / pgxpool","install":"go get github.com/jackc/pgx/v5/pgxpool","snippet":"ctx := context.Background()\npool, err := pgxpool.New(ctx, os.Getenv(\"DATABASE_URL\"))\nif err != nil { return err }\ndefer pool.Close()\n\nvar email string\nerr = pool.QueryRow(ctx,\n    \"SELECT email FROM users WHERE id = $1\", userID,\n).Scan(&email)","notes":["Importe context, os e github.com/jackc/pgx/v5/pgxpool.","Valide DATABASE_URL na inicialização e feche o pool no shutdown.","Este exemplo ilustra consulta parametrizada; trate pgx.ErrNoRows no contrato do repositório."]},
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\topcoes := []string{"database/sql", "pgx"}\n\t// TODO: selecione pgx para recursos específicos do PostgreSQL\n\tfmt.Println(opcoes[0])\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\topcoes := []string{"database/sql", "pgx"}\n\tfmt.Println(opcoes[1])\n}',
  }),
  lesson({
    id: 'ecosystem-sqlc-migrations', title: 'SQL tipado com sqlc e migrações', duration: '24 min',
    description: 'Gere código Go a partir de SQL escrito e versionado pela equipe.',
    explanation: 'sqlc gera métodos Go tipados a partir de consultas SQL e de um schema; instale a CLI conforme a documentação, mantenha `sqlc.yaml`, migrations e consultas SQL no repositório, e regenere código no CI para detectar divergências. Migrações versionadas (por exemplo, golang-migrate ou goose) mudam o schema de forma reproduzível. Planeje mudanças compatíveis em etapas: expandir schema, publicar código compatível, migrar dados e só depois remover campos antigos. Gere código em build separado; não esconda mudanças de schema no startup de cada réplica.',
    prompt: 'Imprima a sequência segura para uma mudança incompatível de banco: expandir, migrar, contrair.',
    hint: 'A implantação gradual mantém versões antigas e novas funcionando durante o rollout.', expectedOutput: 'expandir -> migrar -> contrair',
    localGuide: {"packageName":"sqlc + migrations versionadas","install":"go install github.com/sqlc-dev/sqlc/cmd/sqlc@latest  ·  sqlc generate","snippet":"-- db/query/users.sql\n-- name: GetUser :one\nSELECT id, email, created_at\nFROM users\nWHERE id = $1;\n\n-- Depois de gerar, a chamada do pacote configurado:\nuser, err := queries.GetUser(ctx, userID)","notes":["Configure engine, schema, queries e sql_package no sqlc.yaml.","Gere migrations versionadas separadamente e teste expansão/contração durante deploys.","O pacote e tipos gerados seguem a configuração do repositório."]},
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: descreva as três fases de uma migração gradual\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("expandir -> migrar -> contrair") }',
  }),
  lesson({
    id: 'ecosystem-redis', title: 'Redis como cache e coordenação', duration: '22 min',
    description: 'Use um cliente Redis sem tratar cache como fonte de verdade.',
    explanation: 'Clientes como `github.com/redis/go-redis/v9` oferecem pool de conexões, comandos e integração com `context.Context`. Configure endereço, autenticação, TLS quando necessário e limites; teste a conexão na inicialização. Em cache-aside, leia cache, consulte a fonte de verdade no miss e grave com TTL. Considere stampede, invalidação, serialização, erros e degradação quando Redis falhar. Locks distribuídos exigem protocolo e análise de falhas; `SETNX` sozinho não garante exclusão robusta sob toda falha de rede.',
    prompt: 'No cache-aside, qual é a fonte de verdade? Imprima a resposta.', hint: 'Cache acelera leitura, mas o registro canônico vive no armazenamento primário.', expectedOutput: 'banco primário',
    localGuide: {"packageName":"go-redis v9","install":"go get github.com/redis/go-redis/v9","snippet":"client := redis.NewClient(&redis.Options{\n    Addr: os.Getenv(\"REDIS_ADDR\"),\n})\ndefer client.Close()\n\nerr := client.Set(ctx, \"user:42\", \"Ada\", 5*time.Minute).Err()\nif err != nil { return err }\nname, err := client.Get(ctx, \"user:42\").Result()","notes":["Importe github.com/redis/go-redis/v9; configure autenticação/TLS quando o ambiente exigir.","Use TTL explícito e trate redis.Nil como cache miss.","Defina o comportamento quando o cache fica indisponível; o banco permanece fonte de verdade."]},
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: diferencie o cache da fonte de verdade\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("banco primário") }',
  }),
  lesson({
    id: 'ecosystem-http-router', title: 'Roteamento HTTP com chi', duration: '22 min',
    description: 'Adicione roteamento e middleware sem abandonar os handlers net/http.',
    explanation: '`github.com/go-chi/chi/v5` é um roteador leve compatível com `net/http`. Componha `chi.NewRouter()`, `Use` para middleware, `Route` para grupos e `Get`/`Post` para rotas. Receba dependências por closures ou structs, mantenha handlers com assinatura `http.HandlerFunc`, e teste com `httptest`. Middleware de autenticação, timeout e request ID precisa preservar cancelamento e não registrar credenciais. Para APIs simples, o roteador padrão moderno também pode bastar; escolha pela necessidade real.',
    prompt: 'Imprima a interface padrão que permite combinar handlers e o roteador chi.', hint: 'chi preserva compatibilidade com a interface do pacote HTTP padrão.', expectedOutput: 'net/http',
    localGuide: {"packageName":"chi v5","install":"go get github.com/go-chi/chi/v5","snippet":"r := chi.NewRouter()\nr.Use(middleware.RequestID)\nr.Use(middleware.Recoverer)\nr.Get(\"/users/{userID}\", func(w http.ResponseWriter, r *http.Request) {\n    id := chi.URLParam(r, \"userID\")\n    _, _ = io.WriteString(w, id)\n})\n\nserver := &http.Server{Handler: r}","notes":["Importe chi/v5 e chi/v5/middleware; handlers continuam sendo net/http.","Registre rotas por domínio e mantenha validação e autorização explícitas.","Teste a rota com httptest sem abrir uma porta."]},
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique a interface HTTP usada por handlers e chi\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("net/http") }',
  }),
  lesson({
    id: 'ecosystem-cobra', title: 'CLIs profissionais com Cobra', duration: '20 min',
    description: 'Modele subcomandos, flags e ajuda para ferramentas internas e públicas.',
    explanation: '`github.com/spf13/cobra` estrutura comandos e subcomandos, flags locais/globais, ajuda e geração de shell completion. Separe construção da árvore de comandos da lógica de negócio; use `RunE` para devolver erros, injete dependências e teste cada comando com buffers de entrada/saída. Viper pode integrar configuração por arquivo, ambiente e flags, mas defina precedência documentada e valide configuração na inicialização. Para uma CLI pequena com uma única ação, o pacote `flag` da biblioteca padrão reduz dependências.',
    prompt: 'Uma ferramenta tem comandos `serve` e `migrate`. Imprima o nome da biblioteca apropriada.', hint: 'Pense em uma árvore de subcomandos e ajuda gerada.', expectedOutput: 'cobra',
    localGuide: {"packageName":"Cobra","install":"go get github.com/spf13/cobra","snippet":"rootCmd := &cobra.Command{\n    Use: \"catalog\",\n    Short: \"Gerencia o catálogo\",\n}\nserveCmd := &cobra.Command{\n    Use: \"serve\",\n    RunE: func(cmd *cobra.Command, args []string) error {\n        return server.Run(cmd.Context())\n    },\n}\nrootCmd.AddCommand(serveCmd)\nreturn rootCmd.Execute()","notes":["RunE permite propagar erros e encerrar com status apropriado.","Mantenha construção dos comandos em cmd e lógica do serviço em pacotes testáveis.","Comandos e flags aceitam streams para facilitar testes."]},
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tcomandos := []string{"flag", "cobra"}\n\t// TODO: escolha a biblioteca de subcomandos\n\tfmt.Println(comandos[0])\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tcomandos := []string{"flag", "cobra"}\n\tfmt.Println(comandos[1])\n}',
  }),
  lesson({
    id: 'ecosystem-testify', title: 'Testify e quando ficar com testing', duration: '18 min',
    description: 'Compare assertions e mocks com os recursos nativos do Go.',
    explanation: '`github.com/stretchr/testify` oferece `assert`, `require` e `mock`. Assertions podem tornar falhas legíveis, mas `require` encerra o teste atual; helpers devem receber `t *testing.T` e chamar `t.Helper()`. Prefira testes de tabela e fakes pequenos quando deixam contratos mais claros. Não use mocks para cada método sem necessidade: isso acopla testes à implementação. A biblioteca padrão `testing`, `httptest`, `testing/fstest` e `cmp` de terceiros podem resolver a maioria dos testes sem framework.',
    prompt: 'Qual pacote padrão oferece a base para testes em Go? Imprima o nome.', hint: 'Os arquivos de teste usam sufixo _test.go.', expectedOutput: 'testing',
    localGuide: {"packageName":"testify/require","install":"go get github.com/stretchr/testify","snippet":"func TestCreateUser(t *testing.T) {\n    t.Parallel()\n    got, err := service.Create(context.Background(), input)\n    require.NoError(t, err)\n    assert.Equal(t, \"Ada\", got.Name)\n}\n\n// O pacote consumidor ainda pode usar testes de tabela\n// e fakes pequenos sem mockar todas as dependências.","notes":["Importe assert e require de github.com/stretchr/testify.","require encerra o teste atual quando a pré-condição falha; assert continua coletando verificações.","Não acople o teste a chamadas internas que não fazem parte do contrato."]},
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique o pacote padrão de testes\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("testing") }',
  }),
  lesson({
    id: 'ecosystem-grpc', title: 'gRPC e Protocol Buffers', duration: '26 min',
    description: 'Defina contratos RPC tipados para comunicação entre serviços.',
    explanation: 'Protocol Buffers descreve mensagens e serviços em arquivos `.proto`; `protoc` e plugins Go geram tipos e stubs. gRPC fornece streaming, deadlines, metadados e status tipados. Propague `context` e deadlines, defina compatibilidade evolutiva dos campos, TLS e autenticação, e observe limites de payload. Não reutilize números de campos removidos; reserve-os. REST/JSON pode ser mais apropriado para APIs públicas e integração simples. Teste contratos e compatibilidade entre versões.',
    prompt: 'Imprima o formato de definição de contrato usado por gRPC com Protocol Buffers.', hint: 'A extensão comum dos arquivos de contrato usa essa sigla.', expectedOutput: '.proto',
    localGuide: {"packageName":"gRPC + protobuf","install":"go install google.golang.org/protobuf/cmd/protoc-gen-go@latest  ·  go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest","snippet":"// Após gerar os stubs do arquivo .proto:\nconn, err := grpc.NewClient(target,\n    grpc.WithTransportCredentials(credentials),\n)\nif err != nil { return err }\ndefer conn.Close()\n\nclient := userv1.NewUserServiceClient(conn)\nctx, cancel := context.WithTimeout(ctx, 2*time.Second)\ndefer cancel()\nuser, err := client.GetUser(ctx, &userv1.GetUserRequest{Id: id})","notes":["Fixe protoc e plugins na cadeia de build; não dependa de versões flutuantes em CI.","Gere TLS credentials apropriadas; não use insecure credentials fora de desenvolvimento isolado.","Evolua campos protobuf sem reutilizar números removidos e defina deadlines."]},
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique a extensão do contrato\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println(".proto") }',
  }),
  lesson({
    id: 'ecosystem-messaging', title: 'Kafka, eventos e entrega idempotente', duration: '28 min',
    description: 'Integre produtores e consumidores sem presumir entrega exatamente uma vez.',
    explanation: 'Clientes Kafka como `segmentio/kafka-go` e `confluent-kafka-go` têm trade-offs de API, dependências nativas e operações. Defina chave de partição, schema versionado, política de retry e DLQ; confirme offsets somente após efeito durável. Duplicatas acontecem: handlers devem ser idempotentes com chave de evento ou inbox/outbox. Outbox transacional publica mudanças do banco de modo confiável; CDC pode transportar eventos. Avalie ordering por partição, rebalanceamento, retenção, backpressure e observabilidade antes da escolha do cliente.',
    prompt: 'Como consumidores devem tratar entregas duplicadas? Imprima o princípio.', hint: 'A entrega pode se repetir após falha entre processar e confirmar offset.', expectedOutput: 'idempotência',
    localGuide: {"packageName":"Kafka com kafka-go","install":"go get github.com/segmentio/kafka-go","snippet":"reader := kafka.NewReader(kafka.ReaderConfig{\n    Brokers: []string{broker},\n    Topic: \"orders\",\n    GroupID: \"billing\",\n})\ndefer reader.Close()\n\nfor {\n    msg, err := reader.FetchMessage(ctx)\n    if err != nil { return err }\n    if err := handleIdempotently(ctx, msg); err != nil { return err }\n    if err := reader.CommitMessages(ctx, msg); err != nil { return err }\n}","notes":["Confirme offset somente depois de persistir o efeito do evento.","Use chave idempotente/inbox para suportar reentrega após falha.","Defina política de retry, DLQ, ordenação por partição e shutdown do consumer."]},
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique a propriedade exigida ao consumidor\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("idempotência") }',
  }),
  lesson({
    id: 'ecosystem-observability', title: 'OpenTelemetry: traces, métricas e logs', duration: '25 min',
    description: 'Instrumente serviços com contexto distribuído e exportação desacoplada.',
    explanation: 'OpenTelemetry Go instrumenta traces e métricas e permite exportadores diferentes. Inicialize providers e exporters uma vez, configure sampling e propagação W3C, crie spans em fronteiras úteis e sempre finalize spans. Propague `context.Context` entre HTTP, banco e RPC. Evite atributos de alta cardinalidade e dados pessoais; spans não substituem logs. Adote instrumentação automática quando suportada e instrumentação manual para regras de negócio. Faça shutdown com timeout para exportar buffers sem bloquear indefinidamente.',
    prompt: 'Qual objeto propaga cancelamento e contexto de trace entre chamadas Go? Imprima o nome.', hint: 'Handlers HTTP já recebem esse objeto na requisição.', expectedOutput: 'context.Context',
    localGuide: {"packageName":"OpenTelemetry Go","install":"go get go.opentelemetry.io/otel go.opentelemetry.io/otel/sdk","snippet":"tracer := otel.Tracer(\"catalog/http\")\nctx, span := tracer.Start(r.Context(), \"catalog.get_user\")\ndefer span.End()\n\nuser, err := service.GetUser(ctx, id)\nif err != nil {\n    span.RecordError(err)\n    return err\n}","notes":["Configure SDK, exporter, sampling e propagação W3C na inicialização do processo.","Passe o context recebido para banco e RPC para manter a trace distribuída.","Não grave tokens, dados pessoais ou identificadores de alta cardinalidade como atributos."]},
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique o mecanismo de propagação contextual\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("context.Context") }',
  }),
  lesson({
    id: 'ecosystem-config-secrets', title: 'Configuração, segredos e validação', duration: '22 min',
    description: 'Carregue configuração explicitamente e falhe cedo quando ela é inválida.',
    explanation: 'Bibliotecas como koanf ou Viper podem combinar arquivo, ambiente e flags, mas não substituem um tipo de configuração tipado e validação explícita. Resolva precedência em um único ponto, valide porta, URL, timeouts e dependências antes de abrir listeners. Segredos devem vir de mecanismo apropriado ao ambiente e nunca ser impressos em logs ou mensagens de erro. Separe defaults seguros de valores obrigatórios; evite ler variáveis de ambiente espalhadas pelo domínio.',
    prompt: 'Imprima quando validar configuração obrigatória para que um erro seja encontrado.', hint: 'Faça isso antes de o serviço começar a receber tráfego.', expectedOutput: 'na inicialização',
    localGuide: {"packageName":"Viper","install":"go get github.com/spf13/viper","snippet":"v := viper.New()\nv.SetEnvPrefix(\"CATALOG\")\nv.AutomaticEnv()\nv.SetDefault(\"http.timeout\", \"2s\")\n\naddr := v.GetString(\"http.addr\")\nif addr == \"\" {\n    return errors.New(\"CATALOG_HTTP_ADDR é obrigatório\")\n}","notes":["Centralize precedência entre defaults, arquivo, ambiente e flags.","Converta valores para uma struct validada antes de iniciar listeners.","Busque segredos em mecanismo adequado ao ambiente e nunca os registre em logs."]},
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique quando validar configuração\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("na inicialização") }',
  }),
]

export const ecosystemModules: Module[] = [
  { title: 'Ecossistema de bibliotecas Go', summary: 'Escolha e integre bibliotecas de dados, HTTP, CLI e testes mantendo APIs idiomáticas.', track: 'advanced', lessons: lessons.slice(0, 6) },
  { title: 'Sistemas distribuídos e contratos', summary: 'gRPC, eventos Kafka, idempotência, evolução de schema e integração entre serviços.', track: 'advanced', lessons: lessons.slice(6, 8) },
  { title: 'Observabilidade e configuração em produção', summary: 'OpenTelemetry, propagação de contexto, configuração validada e gestão cuidadosa de segredos.', track: 'advanced', lessons: lessons.slice(8) },
]

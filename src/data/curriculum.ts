import type { CourseResource, CurriculumStage } from '../domain/course'

export type ModuleCurriculum = { stage: CurriculumStage; prerequisites: string[]; outcomes: string[]; resources: CourseResource[] }

const docs = (title: string, url: string): CourseResource => ({ title, url })

export const moduleCurriculum: Record<string, ModuleCurriculum> = {
  'Primeiros passos': {
    stage: 'Iniciante', prerequisites: ['Nenhum: comece aqui.'],
    outcomes: ['Criar e executar um programa Go.', 'Usar variáveis, tipos, condições e laços.'],
    resources: [docs('Tour de Go · fundamentos', 'https://go.dev/tour/basics/1'), docs('Tutorial · primeiros passos', 'https://go.dev/doc/tutorial/getting-started')],
  },
  'Coleções e dados': {
    stage: 'Fundamentos', prerequisites: ['Primeiros passos.'],
    outcomes: ['Percorrer slices e maps.', 'Converter structs para JSON e vice-versa.'],
    resources: [docs('Tour de Go · tipos compostos', 'https://go.dev/tour/moretypes/1'), docs('encoding/json · referência', 'https://pkg.go.dev/encoding/json')],
  },
  'Funções e modelagem': {
    stage: 'Fundamentos', prerequisites: ['Primeiros passos.', 'Coleções e dados.'],
    outcomes: ['Modelar dados com structs e métodos.', 'Definir interfaces pequenas e retornar erros.'],
    resources: [docs('Especificação da linguagem', 'https://go.dev/ref/spec'), docs('Tour de Go · métodos e interfaces', 'https://go.dev/tour/methods/1')],
  },
  'Concorrência': {
    stage: 'Fundamentos', prerequisites: ['Funções e modelagem.'],
    outcomes: ['Executar trabalho em goroutines e trocar dados por channels.', 'Cancelar operações usando context.'],
    resources: [docs('Tour de Go · concorrência', 'https://go.dev/tour/concurrency/1'), docs('Go blog · pipelines e cancelamento', 'https://go.dev/blog/pipelines')],
  },
  'Memória, texto e semântica de tipos': {
    stage: 'Fundamentos', prerequisites: ['Coleções e dados.', 'Funções e modelagem.'],
    outcomes: ['Explicar aliasing, capacidade e cópia de slices.', 'Tratar bytes, runes, ponteiros, nil e defer com intenção.'],
    resources: [docs('Especificação · slices', 'https://go.dev/ref/spec#Slice_types'), docs('Go blog · strings, bytes e runes', 'https://go.dev/blog/strings')],
  },
  'Testes, JSON e entrada/saída': {
    stage: 'Construção', prerequisites: ['Funções e modelagem.', 'Memória, texto e semântica de tipos.'],
    outcomes: ['Cobrir casos de borda com cenários nomeados.', 'Usar Reader/Writer e validar JSON e erros tipados.'],
    resources: [docs('Tutorial oficial · escrever testes', 'https://go.dev/doc/tutorial/add-a-test'), docs('io · abstrações de entrada e saída', 'https://pkg.go.dev/io')],
  },
  'Serviços HTTP e concorrência segura': {
    stage: 'Construção', prerequisites: ['Testes, JSON e entrada/saída.', 'Concorrência.'],
    outcomes: ['Testar handlers sem abrir porta real.', 'Controlar timeouts e proteger estado compartilhado.'],
    resources: [docs('net/http/httptest · referência', 'https://pkg.go.dev/net/http/httptest'), docs('Race detector · tutorial', 'https://go.dev/doc/articles/race_detector')],
  },
  'Biblioteca padrão em aplicações': {
    stage: 'Aplicações', prerequisites: ['Serviços HTTP e concorrência segura.'],
    outcomes: ['Estruturar módulo e CLI com pacotes padrão.', 'Aplicar filesystem abstraído, logs, SQL parametrizado e transações.'],
    resources: [docs('Tutorial oficial · banco relacional', 'https://go.dev/doc/tutorial/database-access'), docs('database/sql · referência', 'https://pkg.go.dev/database/sql')],
  },
  'Tipos e idioms da linguagem': {
    stage: 'Aplicações', prerequisites: ['Biblioteca padrão em aplicações.', 'Funções e modelagem.'],
    outcomes: ['Escolher entre arrays, maps, receivers, closures e generics.', 'Compor erros e recuperar panic apenas em fronteiras.'],
    resources: [docs('Tour de Go · métodos e interfaces', 'https://go.dev/tour/methods/1'), docs('Go Wiki · comentários de revisão', 'https://go.dev/wiki/CodeReviewComments')],
  },
  'Bibliotecas para formatos e arquivos': {
    stage: 'Especialização', prerequisites: ['Testes, JSON e entrada/saída.', 'Biblioteca padrão em aplicações.'],
    outcomes: ['Processar CSV e templates por interfaces de I/O.', 'Criar e inspecionar ZIPs considerando riscos de extração.'],
    resources: [docs('encoding/csv · referência', 'https://pkg.go.dev/encoding/csv'), docs('archive/zip · referência', 'https://pkg.go.dev/archive/zip')],
  },
  'Rede, parsing e segurança': {
    stage: 'Especialização', prerequisites: ['Serviços HTTP e concorrência segura.', 'Funções e modelagem.'],
    outcomes: ['Analisar URLs e padrões de texto com limites conhecidos.', 'Validar HMAC com comparação segura e explicar o que HMAC não protege.'],
    resources: [docs('net/url · referência', 'https://pkg.go.dev/net/url'), docs('Criptografia segura em Go · práticas', 'https://go.dev/doc/security/best-practices')],
  },
  'Concorrência e integração dinâmica': {
    stage: 'Especialização', prerequisites: ['Concorrência.', 'Tipos e idioms da linguagem.'],
    outcomes: ['Usar atomics para estado simples compartilhado.', 'Reconhecer quando reflection aumenta custo e complexidade.'],
    resources: [docs('sync/atomic · referência', 'https://pkg.go.dev/sync/atomic'), docs('reflect · referência', 'https://pkg.go.dev/reflect')],
  },
  'Testes e performance': {
    stage: 'Especialização', prerequisites: ['Testes, JSON e entrada/saída.', 'Concorrência.'],
    outcomes: ['Escrever alvo determinístico para fuzzing.', 'Medir benchmarks e escolher profiles antes de otimizar.'],
    resources: [docs('Tutorial oficial · fuzzing', 'https://go.dev/doc/tutorial/fuzz'), docs('Diagnósticos e pprof', 'https://go.dev/doc/diagnostics')],
  },
  'Tópicos especializados de runtime e build': {
    stage: 'Especialização', prerequisites: ['Biblioteca padrão em aplicações.', 'Tipos e idioms da linguagem.'],
    outcomes: ['Avaliar o custo e os riscos de cgo e unsafe.', 'Usar build tags, geração de código e compilação cruzada.'],
    resources: [docs('cgo · documentação do comando', 'https://pkg.go.dev/cmd/cgo'), docs('Go command · build constraints', 'https://pkg.go.dev/cmd/go#hdr-Build_constraints')],
  },
  'Ecossistema de bibliotecas Go': {
    stage: 'Especialização', prerequisites: ['Biblioteca padrão em aplicações.', 'Serviços HTTP e concorrência segura.'],
    outcomes: ['Avaliar pgx, sqlc, clientes Redis, roteadores HTTP, Cobra e bibliotecas de teste conforme a necessidade.', 'Injetar dependências, parametrizar SQL e validar bibliotecas externas com testes.'],
    resources: [docs('pgx · toolkit PostgreSQL', 'https://pkg.go.dev/github.com/jackc/pgx/v5'), docs('chi · roteador HTTP', 'https://pkg.go.dev/github.com/go-chi/chi/v5'), docs('Cobra · CLI', 'https://pkg.go.dev/github.com/spf13/cobra'), docs('Testify · testes', 'https://pkg.go.dev/github.com/stretchr/testify')],
  },
  'Sistemas distribuídos e contratos': {
    stage: 'Especialização', prerequisites: ['Ecossistema de bibliotecas Go.', 'Concorrência.'],
    outcomes: ['Definir contratos gRPC evolutivos e propagar deadlines.', 'Projetar consumidores idempotentes, retries e outbox para mensageria.'],
    resources: [docs('gRPC para Go', 'https://pkg.go.dev/google.golang.org/grpc'), docs('Protocol Buffers para Go', 'https://pkg.go.dev/google.golang.org/protobuf'), docs('Kafka Go · referência', 'https://pkg.go.dev/github.com/segmentio/kafka-go')],
  },
  'Observabilidade e configuração em produção': {
    stage: 'Produção', prerequisites: ['Sistemas distribuídos e contratos.', 'Biblioteca padrão em aplicações.'],
    outcomes: ['Propagar traces com contexto e exportar telemetria com shutdown controlado.', 'Centralizar, validar e proteger configuração e segredos.'],
    resources: [docs('OpenTelemetry Go · traces', 'https://pkg.go.dev/go.opentelemetry.io/otel'), docs('Viper · configuração', 'https://pkg.go.dev/github.com/spf13/viper'), docs('Context · cancelamento e deadlines', 'https://pkg.go.dev/context')],
  },
  'Arquitetura de aplicações Go': {
    stage: 'Especialização', prerequisites: ['Funções e modelagem.', 'Biblioteca padrão em aplicações.'],
    outcomes: ['Organizar pacotes por responsabilidade e limitar APIs públicas.', 'Compor adapters explicitamente e traduzir erros nas fronteiras.'],
    resources: [docs('Organização de módulos e pacotes', 'https://go.dev/doc/modules/layout'), docs('Go Wiki · comentários de revisão', 'https://go.dev/wiki/CodeReviewComments'), docs('errors · encadeamento e comparação', 'https://pkg.go.dev/errors')],
  },
  'Perfilamento aplicado e regressões': {
    stage: 'Especialização', prerequisites: ['Testes e performance.', 'Diagnóstico e observabilidade do runtime.'],
    outcomes: ['Construir baseline de benchmark e interpretar CPU e heap profiles.', 'Comparar regressões antes/depois e avaliar custo de alocação com contexto.'],
    resources: [docs('Diagnósticos e pprof', 'https://go.dev/doc/diagnostics'), docs('testing · benchmarks', 'https://pkg.go.dev/testing#hdr-Benchmarks'), docs('benchstat · comparação de benchmarks', 'https://pkg.go.dev/golang.org/x/perf/cmd/benchstat')],
  },
  'CI/CD e cadeia de entrega Go': {
    stage: 'Produção', prerequisites: ['Perfilamento aplicado e regressões.', 'Criptografia e transporte seguro.'],
    outcomes: ['Automatizar format, vet, testes, race detector e builds rastreáveis.', 'Revisar módulos e verificar vulnerabilidades conhecidas no CI.'],
    resources: [docs('Go command · módulos e dependências', 'https://go.dev/ref/mod'), docs('govulncheck · referência', 'https://pkg.go.dev/golang.org/x/vuln/cmd/govulncheck'), docs('go vet · referência', 'https://pkg.go.dev/cmd/vet')],
  },
  'Go em containers e Kubernetes': {
    stage: 'Produção', prerequisites: ['CI/CD e cadeia de entrega Go.', 'Serviços HTTP em produção.'],
    outcomes: ['Implementar health probes com semânticas separadas.', 'Alinhar sinais, recursos de pod e shutdown ao orçamento do cluster.'],
    resources: [docs('Go · construir e instalar aplicação', 'https://go.dev/doc/tutorial/compile-install'), docs('net/http · shutdown do servidor', 'https://pkg.go.dev/net/http#Server.Shutdown'), docs('Go runtime · GOMAXPROCS', 'https://pkg.go.dev/runtime#GOMAXPROCS')],
  },
  'Decisões sênior em serviços Go': {
    stage: 'Produção', prerequisites: ['Go em containers e Kubernetes.', 'Perfilamento aplicado e regressões.'],
    outcomes: ['Definir SLO, orçamento de erro e estimativas explícitas de capacidade.', 'Projetar backpressure, deadlines, evolução compatível e resposta a incidentes.'],
    resources: [docs('Go · política de compatibilidade', 'https://go.dev/doc/go1compat'), docs('Go modules · versionamento', 'https://go.dev/ref/mod#major-version-suffixes'), docs('Context · deadlines e cancelamento', 'https://pkg.go.dev/context')],
  },
  'Coleções da biblioteca moderna': {
    stage: 'Especialização', prerequisites: ['Coleções e dados.', 'Tipos e idioms da linguagem.'],
    outcomes: ['Usar helpers de slices sem ignorar mutação.', 'Clonar maps e identificar cópias rasas e concorrência insegura.'],
    resources: [docs('slices · referência', 'https://pkg.go.dev/slices'), docs('maps · referência', 'https://pkg.go.dev/maps')],
  },
  'Criptografia e transporte seguro': {
    stage: 'Produção', prerequisites: ['Rede, parsing e segurança.', 'Serviços HTTP e concorrência segura.'],
    outcomes: ['Gerar tokens com crypto/rand.', 'Configurar uma versão mínima de TLS sem desabilitar validação.'],
    resources: [docs('crypto/rand · referência', 'https://pkg.go.dev/crypto/rand'), docs('crypto/tls · referência', 'https://pkg.go.dev/crypto/tls')],
  },
  'Serviços HTTP em produção': {
    stage: 'Produção', prerequisites: ['Serviços HTTP e concorrência segura.', 'Biblioteca padrão em aplicações.'],
    outcomes: ['Configurar limites de tempo para conexões HTTP.', 'Encerrar servidor com prazo sem interromper trabalho ativo.'],
    resources: [docs('net/http · servidor e timeouts', 'https://pkg.go.dev/net/http#Server'), docs('Go blog · context e cancelamento', 'https://go.dev/blog/context')],
  },
  'Diagnóstico e observabilidade do runtime': {
    stage: 'Produção', prerequisites: ['Testes e performance.', 'Serviços HTTP em produção.'],
    outcomes: ['Usar contadores locais sem expor diagnóstico indevidamente.', 'Capturar trace e escolher entre trace e pprof conforme a pergunta.'],
    resources: [docs('expvar · referência', 'https://pkg.go.dev/expvar'), docs('runtime/trace · referência', 'https://pkg.go.dev/runtime/trace')],
  },
  'Atalhos idiomáticos para quem já programa': {
    stage: 'Onboarding rápido', prerequisites: ['Experiência com programação em outra linguagem.'],
    outcomes: ['Distinguir declaração curta :=, atribuição =, var e zero values.', 'Converter tipos numericamente com intenção e traduzir loops para for/range.', 'Reconhecer erros, interfaces, generics e diferenças de escopo em Go.'],
    resources: [docs('Tour de Go · percurso completo', 'https://go.dev/tour/'), docs('Especificação da linguagem', 'https://go.dev/ref/spec')],
  },
  'Entrar em um repositório Go': {
    stage: 'Onboarding rápido', prerequisites: ['Experiência com programação.', 'Atalhos idiomáticos para quem já programa.'],
    outcomes: ['Localizar go.mod, importar pacotes e distinguir biblioteca padrão de dependência externa.', 'Adicionar uma biblioteca com go get e revisar go.mod/go.sum.', 'Reconhecer API pública e adicionar contexto a erros sem perder sua causa.'],
    resources: [docs('Tutorial oficial · criar um módulo', 'https://go.dev/doc/tutorial/create-module'), docs('Referência de módulos Go', 'https://go.dev/ref/mod')],
  },
  'Testar e alterar APIs': {
    stage: 'Onboarding rápido', prerequisites: ['Entrar em um repositório Go.'],
    outcomes: ['Transformar contrato em casos nomeados.', 'Validar JSON e compor handlers com middleware pequeno.'],
    resources: [docs('Tutorial oficial · escrever testes', 'https://go.dev/doc/tutorial/add-a-test'), docs('net/http · referência', 'https://pkg.go.dev/net/http')],
  },
  'Conectar serviços e dependências': {
    stage: 'Onboarding rápido', prerequisites: ['Testar e alterar APIs.'],
    outcomes: ['Definir timeouts e limites para chamadas downstream.', 'Injetar dependências, registrar logs e propagar cancelamento.'],
    resources: [docs('context · referência', 'https://pkg.go.dev/context'), docs('Go blog · pipelines e cancelamento', 'https://go.dev/blog/pipelines')],
  },
  'Configurar e entregar mudanças': {
    stage: 'Onboarding rápido', prerequisites: ['Conectar serviços e dependências.'],
    outcomes: ['Validar configuração antes de iniciar o servidor.', 'Executar verificações proporcionais e revisar o diff.'],
    resources: [docs('Segurança em Go · boas práticas', 'https://go.dev/doc/security/best-practices'), docs('Go Wiki · comentários de revisão', 'https://go.dev/wiki/CodeReviewComments')],
  },
}

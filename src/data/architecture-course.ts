import type { Lesson, Module } from '../domain/course'

const lesson = (item: Omit<Lesson, 'track'>): Lesson => ({ ...item, track: 'advanced' })

const lessons: Lesson[] = [
  lesson({
    id: 'architecture-package-boundaries', title: 'Definir limites de pacotes pelo domínio', duration: '22 min',
    description: 'Organize pacotes para expressar responsabilidade e reduzir dependências acidentais.',
    explanation: 'Em Go, o diretório normalmente é o pacote. Prefira nomes curtos e específicos, mantenha implementação interna fora da API pública e evite pacotes genéricos como `common`, `util` ou `models`. Comece com poucos pacotes e extraia um limite quando houver uma razão de domínio ou reutilização. `internal/` bloqueia imports externos ao módulo; `cmd/` costuma conter composição de executáveis. Não espelhe automaticamente camadas e tabelas do banco em dezenas de diretórios.',
    prompt: 'Imprima a convenção usada para limitar imports a um módulo.', hint: 'O nome do diretório começa com internal/.', expectedOutput: 'internal/',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique o diretório de visibilidade restrita\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("internal/") }',
  }),
  lesson({
    id: 'architecture-ports', title: 'Interfaces como portas do consumidor', duration: '24 min',
    description: 'Defina interfaces pequenas perto do código que precisa do comportamento.',
    explanation: 'Uma interface em Go descreve comportamento e é satisfeita implicitamente. Defina-a no pacote consumidor, com somente os métodos necessários; evite interfaces amplas criadas antes de existir uma substituição concreta. Um caso comum é `type Store interface { Save(context.Context, Item) error }`. Implemente um adapter PostgreSQL e um fake de teste. Tipos concretos continuam adequados quando não há necessidade de polimorfismo. Isso não exige um framework de injeção.',
    prompt: 'Imprima o princípio para interfaces pequenas em Go.', hint: 'A abstração pertence a quem a utiliza.', expectedOutput: 'interface do consumidor',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: descreva onde a interface deve ser definida\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("interface do consumidor") }',
  }),
  lesson({
    id: 'architecture-composition-root', title: 'Compor dependências em cmd', duration: '22 min',
    description: 'Mantenha criação de recursos e conexões no ponto de entrada do processo.',
    explanation: 'O composition root lê configuração, cria logger, pool de banco, clients e adapters, injeta dependências e inicia o servidor. Em Go, isso pode ser código explícito em `cmd/api/main.go`; não é necessário um container de DI. Feche recursos no ciclo de vida correto, propague context e trate erro de inicialização antes de aceitar tráfego. Evite singletons globais, que escondem dependências e dificultam testes.',
    prompt: 'Imprima o diretório que normalmente compõe e inicia o executável.', hint: 'O caminho convencional para o main é cmd/<nome>.', expectedOutput: 'cmd/',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique o diretório do ponto de entrada\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("cmd/") }',
  }),
  lesson({
    id: 'architecture-errors-boundary', title: 'Traduzir erros nas fronteiras', duration: '20 min',
    description: 'Preserve causas técnicas internamente e traduza falhas para contratos da API.',
    explanation: 'Um adapter pode devolver erro com `%w` e contexto de operação. O domínio deve expor erros sentinela ou tipos próprios quando o chamador toma uma decisão, não detalhes do driver. No handler, use `errors.Is`/`errors.As` para traduzir not found e conflito em status HTTP; registre a causa sem incluir credenciais nem retornar stack trace ao cliente. Evite comparar texto do erro e não converta todo erro em 500 sem contexto.',
    prompt: 'Imprima a função padrão para reconhecer uma causa embrulhada.', hint: 'Ela procura uma causa ao longo da cadeia de erros.', expectedOutput: 'errors.Is',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique o helper que percorre a cadeia de erros\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("errors.Is") }',
  }),
]

export const architectureModules: Module[] = [
  { title: 'Arquitetura de aplicações Go', summary: 'Limites de pacote, portas pequenas, composição explícita e tradução de erros entre camadas.', track: 'advanced', lessons },
]

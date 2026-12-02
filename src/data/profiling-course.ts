import type { Lesson, Module } from '../domain/course'

const lesson = (item: Omit<Lesson, 'track'>): Lesson => ({ ...item, track: 'advanced' })

const lessons: Lesson[] = [
  lesson({
    id: 'profiling-benchmark-baseline', title: 'Criar baseline de benchmark', duration: '20 min',
    description: 'Meça uma operação representativa antes de alterar sua implementação.',
    explanation: 'Coloque `BenchmarkX(b *testing.B)` em arquivo `_test.go`, prepare dados antes do loop, use `b.ReportAllocs()` quando alocações importarem e execute `go test -run=^$ -bench=Nome -benchmem ./...`. Guarde ambiente, commit, carga e resultado. Benchmarks variam com CPU e ruído; compare várias execuções e use `benchstat` quando precisar análise estatística. Não transforme microbenchmark sem relação com carga real em objetivo do sistema.',
    prompt: 'Imprima o comando que mede benchmark e alocações.', hint: 'Inclua -bench e -benchmem.', expectedOutput: 'go test -run=^$ -bench=. -benchmem ./...',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: imprima o comando de benchmark com alocações\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("go test -run=^$ -bench=. -benchmem ./...") }',
  }),
  lesson({
    id: 'profiling-pprof-cpu', title: 'Investigar CPU com pprof', duration: '22 min',
    description: 'Gere um profile de CPU e localize funções dominantes antes de otimizar.',
    explanation: 'Perfis de teste podem ser criados com `go test -bench=. -cpuprofile=cpu.out ./...`; analise com `go tool pprof cpu.out`, depois use `top`, `list NomeDaFuncao` ou interface web. Para processo HTTP, exponha `net/http/pprof` somente em listener de diagnóstico protegido e use `go tool pprof http://host/debug/pprof/profile?seconds=30`. Perfis podem conter nomes de funções e dados sensíveis em labels; restrinja acesso e retenção. CPU profile responde onde o tempo de CPU foi gasto, não toda causa de latência.',
    prompt: 'Imprima o comando para gerar um profile de CPU em testes.', hint: 'Use a flag -cpuprofile.', expectedOutput: 'go test -bench=. -cpuprofile=cpu.out ./...',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: mostre como capturar CPU profile\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("go test -bench=. -cpuprofile=cpu.out ./...") }',
  }),
  lesson({
    id: 'profiling-memory-allocs', title: 'Distinguir heap vivo de alocações', duration: '22 min',
    description: 'Use perfis de heap e alocações para entender pressão sobre garbage collector.',
    explanation: 'Gere profile de memória com `go test -bench=. -memprofile=mem.out ./...` e investigue `go tool pprof -alloc_space mem.out` para volume alocado, ou `-inuse_space` para heap ainda vivo. Uma função pode alocar muito sem reter memória; outra pode reter objetos por muito tempo. `-benchmem` compara bytes e alocações por operação. Reduza alocações somente se medição e metas de latência/GC justificarem, mantendo correção e legibilidade.',
    prompt: 'Imprima a métrica que representa memória alocada ao longo do tempo.', hint: 'Contraste com inuse_space, que representa heap retido.', expectedOutput: 'alloc_space',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique a métrica cumulativa de alocação\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("alloc_space") }',
  }),
  lesson({
    id: 'profiling-regression-gates', title: 'Detectar regressões sem perseguir micro-otimização', duration: '20 min',
    description: 'Transforme medições em comparação repetível e critério de aceite.',
    explanation: 'Compare a mesma carga e ambiente entre commits, execute múltiplas amostras e considere distribuição, throughput, p95/p99 e uso de memória. `benchstat` ajuda a analisar saída de benchmarks. Perfis devem guiar a hipótese; valide a mudança com testes, race detector e benchmark pós-alteração. Para otimização de binário, PGO depende de perfil representativo e precisa ser repetível no processo de build. Defina regressão relevante para o produto em vez de um limite universal arbitrário.',
    prompt: 'Imprima a ferramenta comum para comparar resultados de benchmark Go.', hint: 'É publicada no conjunto de ferramentas Go.', expectedOutput: 'benchstat',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique a ferramenta de comparação estatística\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("benchstat") }',
  }),
]

export const profilingModules: Module[] = [
  { title: 'Perfilamento aplicado e regressões', summary: 'Construa baselines e leia profiles de CPU e memória para otimizar com evidência.', track: 'advanced', lessons },
]

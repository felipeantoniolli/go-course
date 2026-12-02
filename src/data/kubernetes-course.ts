import type { Lesson, Module } from '../domain/course'

const lesson = (item: Omit<Lesson, 'track'>): Lesson => ({ ...item, track: 'advanced' })

const lessons: Lesson[] = [
  lesson({
    id: 'kubernetes-container-contract', title: 'Contrato do processo Go no container', duration: '22 min',
    description: 'Execute como processo previsível, com sinais, logs e filesystem compatíveis com containers.',
    explanation: 'Um container de serviço deve executar o binário como processo principal, escrever logs em stdout/stderr, ler configuração do ambiente e tratar SIGTERM para shutdown gracioso. Use imagem final pequena e usuário não root; copie apenas o artefato e certificados necessários. Não dependa de estado gravável no filesystem efêmero. Teste a imagem pelo mesmo comando e argumentos usados no cluster; um Dockerfile enxuto não substitui gestão de patches da imagem base.',
    prompt: 'Imprima o sinal comum que Kubernetes envia antes de encerrar um container.', hint: 'É o sinal que pode iniciar shutdown gracioso.', expectedOutput: 'SIGTERM',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique o sinal de encerramento gracioso\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("SIGTERM") }',
  }),
  lesson({
    id: 'kubernetes-probes', title: 'Separar startup, readiness e liveness', duration: '24 min',
    description: 'Implemente endpoints de saúde que representem estados distintos do serviço.',
    explanation: 'Startup probe dá tempo para inicialização lenta; readiness indica se a instância deve receber tráfego; liveness identifica processo que precisa ser reiniciado. Não faça liveness falhar apenas porque um banco externo está temporariamente indisponível, ou pode reiniciar todas as réplicas em cascata. Readiness pode considerar dependências conforme o objetivo; endpoints devem ser baratos, protegidos e sem vazar detalhes internos.',
    prompt: 'Imprima a probe que impede tráfego para uma instância ainda não pronta.', hint: 'Ela sinaliza se a instância deve entrar nos endpoints do serviço.', expectedOutput: 'readiness',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: identifique a probe que controla tráfego\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("readiness") }',
  }),
  lesson({
    id: 'kubernetes-resource-budget', title: 'Requests, limits e concorrência Go', duration: '24 min',
    description: 'Conecte orçamento de CPU/memória do pod ao comportamento do runtime Go.',
    explanation: 'Kubernetes usa requests para scheduling e limits para restrição; CPU pode ser throttled e memória acima do limite pode encerrar o container. O runtime Go moderno pode observar limites de CPU/memória dependendo da versão, mas valide a versão do Go e a configuração concreta. Dimensione GOMAXPROCS e GOMEMLIMIT de forma consciente, teste sob carga e monitore throttling, GC e latência. Não copie limites de outro serviço sem medir.',
    prompt: 'Imprima a unidade normalmente usada em requests de memória Kubernetes.', hint: 'Memória é expressa em bytes ou sufixos binários/decimais, não cores.', expectedOutput: 'bytes',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique a dimensão da unidade de memória\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("bytes") }',
  }),
  lesson({
    id: 'kubernetes-shutdown-budget', title: 'Alinhar shutdown ao terminationGracePeriodSeconds', duration: '22 min',
    description: 'Faça o prazo de encerramento da aplicação caber no orçamento do orquestrador.',
    explanation: 'No SIGTERM, pare de aceitar tráfego, falhe readiness, encerre o servidor com `http.Server.Shutdown(ctx)` e feche dependências após o trabalho ativo. O deadline interno deve caber no `terminationGracePeriodSeconds`, deixando margem antes do SIGKILL. Considere preStop, conexões keep-alive, filas e drenagem do load balancer. Shutdown gracioso precisa de cancelamento e prazo; não espere indefinidamente por goroutines.',
    prompt: 'Imprima o método HTTP usado para encerrar listeners e aguardar requests ativos.', hint: 'Ele recebe context e preserva conexões em andamento até o prazo.', expectedOutput: 'Server.Shutdown',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique o método de desligamento gracioso\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("Server.Shutdown") }',
  }),
]

export const kubernetesModules: Module[] = [
  { title: 'Go em containers e Kubernetes', summary: 'Sinais, health probes, limites de recursos e desligamento gracioso em serviços Go.', track: 'advanced', lessons },
]

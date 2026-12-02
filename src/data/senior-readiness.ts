export const seniorReadiness = {
  title: 'Régua de prontidão para serviços Go em produção',
  description: 'Use evidências de código e decisões para avaliar autonomia. Completar horas ou aulas, sozinho, não comprova senioridade; cada critério deve aparecer em um projeto revisado e explicado por você.',
  criteria: [
    {
      title: 'Go idiomático e APIs sustentáveis',
      expectation: 'Organiza pacotes com limites claros, trata erros com contexto, escolhe interfaces pequenas e explica compatibilidade de API e módulos.',
      evidence: 'Arquitetura de aplicações Go · Tipos e idioms · Decisões sênior em serviços Go',
      project: 'Projeto 5: limites de pacote e contrato HTTP',
    },
    {
      title: 'Concorrência limitada e cancelável',
      expectation: 'Define limite de workers, propaga context, evita data races e demonstra que tarefas terminam no sucesso, erro e shutdown.',
      evidence: 'Concorrência · Serviços HTTP em produção · Go em containers e Kubernetes',
      project: 'Projetos 3 e 5 · go test -race ./...',
    },
    {
      title: 'Dados corretos e mudanças compatíveis',
      expectation: 'Parametriza SQL, usa transações quando há invariantes, planeja migrations graduais e torna retries seguros com idempotência.',
      evidence: 'Biblioteca padrão em aplicações · Ecossistema de bibliotecas Go · Sistemas distribuídos e contratos',
      project: 'Projetos 4 e 5 · migrations, constraints e chave idempotente',
    },
    {
      title: 'Capacidade e confiabilidade explícitas',
      expectation: 'Estima carga com premissas revisáveis, define SLO e orçamento de erro, limita filas e explica degradação sob saturação.',
      evidence: 'Perfilamento aplicado e regressões · Decisões sênior em serviços Go',
      project: 'Projeto 5 · fila limitada, 503 e Retry-After',
    },
    {
      title: 'Operação observável e segura',
      expectation: 'Usa logs estruturados, traces e profiles com acesso controlado; configura probes, timeouts, TLS e encerramento com prazo.',
      evidence: 'Observabilidade e configuração em produção · Serviços HTTP em produção · Go em containers e Kubernetes',
      project: 'Projetos 4 e 5 · readiness e shutdown',
    },
    {
      title: 'Entrega e aprendizado de falhas',
      expectation: 'Mantém gates de CI, build rastreável e dependências revisadas; conduz revisão técnica e transforma incidentes em ações verificáveis.',
      evidence: 'CI/CD e cadeia de entrega Go · Decisões sênior em serviços Go',
      project: 'Projeto 5 · Docker, testes, vet e roteiro de revisão',
    },
  ],
} as const

import type { Lesson, Module } from '../domain/course'

const lesson = (item: Omit<Lesson, 'track'>): Lesson => ({ ...item, track: 'advanced' })

const lessons: Lesson[] = [
  lesson({
    id: 'senior-slo-budget', title: 'SLO e orçamento de erro', duration: '22 min',
    description: 'Converta um alvo de disponibilidade em um limite explícito para falhas.',
    explanation: 'SLO é objetivo interno medido por uma métrica e janela definidas; SLA é compromisso externo com consequências. Para um SLO de 99,9% numa janela de 30 dias, o orçamento teórico é 43,2 minutos de indisponibilidade. Defina o que conta como evento bom, exclua tráfego inválido com critério documentado e meça no caminho percebido pelo usuário. Burn rate rápido pode interromper releases arriscados; não trate o número sem janela e fonte como promessa universal.',
    prompt: 'Calcule minutos de orçamento em 30 dias para disponibilidade 99,9% e imprima 43.2.',
    hint: 'Orçamento = duração da janela × (1 − disponibilidade).', expectedOutput: '43.2',
    code: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\talvo := 0.999\n\tjanelaMinutos := 30 * 24 * 60\n\t// TODO: calcule o orçamento de erro\n\tfmt.Println(\"TODO\", alvo, janelaMinutos)\n}",
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\talvo := 0.999\n\tjanelaMinutos := 30 * 24 * 60\n\torcamento := float64(janelaMinutos) * (1 - alvo)\n\tfmt.Printf("%.1f\\n", orcamento)\n}',
  }),
  lesson({
    id: 'senior-capacity-estimate', title: 'Estimar capacidade e margem de pico', duration: '22 min',
    description: 'Transforme tráfego diário em uma primeira estimativa de RPS médio e de pico.',
    explanation: 'Estimativa inicial ajuda a escolher perguntas e validar ordem de grandeza; não substitui medição. Para 100 mil requisições por dia, média é pouco mais de 1 req/s, mas sazonalidade, pico, fan-out e retries podem multiplicar a carga. Estime também bytes por resposta, conexões e custo do caminho crítico; depois valide com perfil e teste de carga representativo. Escreva premissas para que outra pessoa possa revisar o resultado.',
    prompt: 'Converta 100.000 requisições por dia em RPS médio e imprima 1.16.',
    hint: 'Divida pela quantidade de segundos em 24 horas e arredonde a duas casas.', expectedOutput: '1.16',
    code: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\trequisicoesDia := 100000.0\n\tsegundosDia := 24 * 60 * 60\n\t// TODO: calcule requisições por segundo\n\tfmt.Println(\"TODO\", requisicoesDia, segundosDia)\n}",
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\trequisicoesDia := 100000.0\n\tsegundosDia := 24 * 60 * 60\n\trps := requisicoesDia / float64(segundosDia)\n\tfmt.Printf("%.2f\\n", rps)\n}',
  }),
  lesson({
    id: 'senior-backpressure', title: 'Aplicar backpressure sob sobrecarga', duration: '24 min',
    description: 'Limite trabalho pendente e recuse carga antes de esgotar recursos.',
    explanation: 'Uma fila sem limite apenas transforma sobrecarga em latência e consumo de memória. Limite concorrência e capacidade da fila, propague deadlines e defina o que fazer quando saturar: rejeitar cedo, reduzir qualidade, coalescer trabalho ou persistir em fila durável. Retry com backoff e jitter precisa de orçamento; retries ilimitados amplificam falhas. Proteções devem ter métricas e comportamento testado, não esconder erro do chamador.',
    prompt: 'Quando o limite de trabalho está cheio, escolha a política de serviço online: rejeitar cedo.',
    hint: 'É melhor devolver erro explícito do que aceitar trabalho sem limite.', expectedOutput: 'rejeitar cedo',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tpoliticas := []string{"enfileirar para sempre", "rejeitar cedo"}\n\t// TODO: escolha a política com limite explícito\n\tfmt.Println(politicas[0])\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tpoliticas := []string{"enfileirar para sempre", "rejeitar cedo"}\n\tfmt.Println(politicas[1])\n}',
  }),
  lesson({
    id: 'senior-timeout-budget', title: 'Dividir deadline entre dependências', duration: '22 min',
    description: 'Reserve tempo para o serviço responder e propague deadlines aos downstreams.',
    explanation: 'Se a API tem budget total de 800 ms, não dê 800 ms a cada chamada serial. Reserve tempo para validação, rede e resposta e divida o restante entre dependências; chamadas paralelas seguem outro cálculo. `context.WithTimeout` cria deadline descendente e não deve estendê-lo além do pai. Meça latência real, configure timeout nos clients e trate cancelamento como resultado esperado durante shutdown. Um timeout não interrompe código que ignora context.',
    prompt: 'Com 800 ms totais, reserve 100 ms para a resposta e use 300 ms para cada uma de duas dependências seriais. Imprima 700.',
    hint: 'Budget downstream = total − reserva; limite cada chamada de acordo com o plano sequencial.', expectedOutput: '700',
    code: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\ttotal := 800\n\treservaResposta := 100\n\t// TODO: encontre o budget total para dependências\n\tfmt.Println(\"TODO\", total, reservaResposta)\n}",
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\ttotal := 800\n\treservaResposta := 100\n\tbudgetDownstream := total - reservaResposta\n\tfmt.Println(budgetDownstream)\n}',
  }),
  lesson({
    id: 'senior-api-evolution', title: 'Evoluir API e módulo sem quebrar consumidores', duration: '24 min',
    description: 'Planeje compatibilidade para APIs Go públicas, módulos e contratos serializados.',
    explanation: 'Antes de mudar API pública, identifique consumidores, política de compatibilidade e janela de migração. Adicionar campos opcionais tende a ser mais compatível do que renomear/remover; mudança incompatível de módulo principal usa novo major e, a partir de v2, sufixo `/v2` no caminho do módulo/import. Para JSON e protobuf, preserve semântica dos campos e teste clientes antigos. Marque APIs obsoletas antes de remover e mantenha changelog com passos de migração.',
    prompt: 'Imprima o sufixo esperado no caminho de import de uma versão major v2.',
    hint: 'O major maior ou igual a 2 aparece no caminho do módulo.', expectedOutput: '/v2',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: mostre o sufixo do caminho para major v2\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("/v2") }',
  }),
  lesson({
    id: 'senior-postmortem', title: 'Conduzir incidente e postmortem útil', duration: '24 min',
    description: 'Use evidência, comunicação e ações sistêmicas para reduzir repetição de falhas.',
    explanation: 'Durante incidente, estabilize serviço, mantenha canal e responsável pela comunicação, registre linha do tempo e decisões. Depois, faça análise sem culpar indivíduos: identifique condições técnicas e organizacionais, quais sinais estavam disponíveis e quais barreiras falharam. Ações precisam de dono, prazo e mecanismo de verificação; prefira reduzir raio de impacto, melhorar detecção ou tornar rollback seguro a “ter mais cuidado”. Compartilhe aprendizado sem expor dados sensíveis.',
    prompt: 'Escolha o foco de um postmortem sem culpa e imprima “melhorar o sistema”.',
    hint: 'A investigação deve gerar mudanças verificáveis no sistema e no processo.', expectedOutput: 'melhorar o sistema',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfocos := []string{"encontrar culpado", "melhorar o sistema"}\n\t// TODO: escolha o foco de aprendizado\n\tfmt.Println(focos[0])\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfocos := []string{"encontrar culpado", "melhorar o sistema"}\n\tfmt.Println(focos[1])\n}',
  }),
]

export const seniorEngineeringModules: Module[] = [
  { title: 'Decisões sênior em serviços Go', summary: 'SLOs, capacidade, backpressure, deadlines, compatibilidade e aprendizado de incidentes.', track: 'advanced', lessons },
]

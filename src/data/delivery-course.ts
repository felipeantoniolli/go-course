import type { Lesson, Module } from '../domain/course'

const lesson = (item: Omit<Lesson, 'track'>): Lesson => ({ ...item, track: 'advanced' })

const lessons: Lesson[] = [
  lesson({
    id: 'delivery-quality-gates', title: 'Gates de qualidade para pull requests', duration: '22 min',
    description: 'Automatize formatação, análise estática e testes no CI.',
    explanation: 'Um pipeline Go básico instala a versão fixada no `go.mod`/toolchain do projeto e executa `gofmt -w` (ou falha se houver diff), `go vet ./...` e `go test ./...`. Rode comandos do diretório do módulo, registre versões e mantenha o pipeline determinístico. CI valida mudanças; não deve depender de segredos de produção. Inclua testes de integração em serviço isolado quando necessário e separe-os claramente dos rápidos.',
    prompt: 'Imprima o comando que executa testes de todos os pacotes do módulo.', hint: 'Use ./... para recorrer a subdiretórios.', expectedOutput: 'go test ./...',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique o comando de testes do módulo\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("go test ./...") }',
  }),
  lesson({
    id: 'delivery-race-crossbuild', title: 'Adicionar race detector e builds de destino', duration: '22 min',
    description: 'Valide acessos concorrentes e compile para a plataforma implantada.',
    explanation: '`go test -race ./...` instrumenta testes para encontrar data races, mas é mais lento e só encontra caminhos executados; inclua cenários concorrentes relevantes. Build cruzado pode usar `GOOS=linux GOARCH=amd64 go build ./...`; cgo pode exigir toolchain de destino. Testes precisam rodar no ambiente apropriado: cross-compile não executa o binário. Fixe versão e arquitetura da imagem de runtime e confira compatibilidade de libc se usar cgo.',
    prompt: 'Imprima o comando de teste com detector de data races.', hint: 'A flag fica após `go test`.', expectedOutput: 'go test -race ./...',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: mostre o comando com race detector\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("go test -race ./...") }',
  }),
  lesson({
    id: 'delivery-reproducible-build', title: 'Builds repetíveis e artefatos rastreáveis', duration: '24 min',
    description: 'Gere binário com metadados de revisão e valide o artefato que será publicado.',
    explanation: 'Build de release deve começar de checkout limpo, usar dependências verificadas pelo `go.sum` e registrar commit, versão do Go e parâmetros. `go build -trimpath -buildvcs=true` reduz caminhos locais e inclui metadados VCS quando disponíveis. `-ldflags` pode preencher versão, mas evite gravar segredos. Faça upload do binário/imagem por digest e promova o mesmo artefato entre ambientes em vez de rebuildar sem rastreabilidade.',
    prompt: 'Imprima a flag que remove caminhos locais dos metadados do binário.', hint: 'Ela é usada no comando go build.', expectedOutput: '-trimpath',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique a flag de build sem caminhos locais\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("-trimpath") }',
  }),
  lesson({
    id: 'delivery-supply-chain', title: 'Higiene da cadeia de dependências', duration: '20 min',
    description: 'Revise, atualize e verifique dependências com ferramentas do ecossistema Go.',
    explanation: '`go mod tidy` sincroniza imports e go.mod; `go mod verify` verifica conteúdo em cache contra hashes esperados; `govulncheck ./...` analisa vulnerabilidades conhecidas alcançáveis. Fixe ações de CI por referência confiável e revise mudanças automatizadas. A checagem de vulnerabilidade não substitui revisão de dependência, atualização de runtime ou resposta a incidentes. Gere SBOM se o processo de distribuição exigir e não aceite módulos privados sem política de origem.',
    prompt: 'Imprima o comando oficial para verificar vulnerabilidades alcançáveis em código Go.', hint: 'A ferramenta se chama govulncheck.', expectedOutput: 'govulncheck ./...',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: indique o comando da análise de vulnerabilidades\n\tfmt.Println("TODO")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println("govulncheck ./...") }',
  }),
]

export const deliveryModules: Module[] = [
  { title: 'CI/CD e cadeia de entrega Go', summary: 'Gates de teste, race detector, build repetível, artefatos rastreáveis e análise de dependências.', track: 'advanced', lessons },
]

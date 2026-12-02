import type { Course, Lesson, Module, Track } from '../domain/course'
import { extendedModules } from './extended-course'
import { capstoneProjects } from './projects'
import { applicationModules } from './applications-course'
import { idiomModules } from './idioms-course'
import { specializedModules } from './specialized-course'
import { ecosystemModules } from './ecosystem-course'
import { sprintModules } from './sprint-course'
import { productionModules } from './production-course'
import { architectureModules } from './architecture-course'
import { profilingModules } from './profiling-course'
import { deliveryModules } from './delivery-course'
import { kubernetesModules } from './kubernetes-course'
import { seniorEngineeringModules } from './senior-engineering-course'
import { moduleCurriculum } from './curriculum'

function exercise(
  lesson: Omit<Lesson, 'track'>,
  track: Track,
): Lesson {
  return { ...lesson, track }
}

const foundation: Lesson[] = [
  exercise({
    id: 'hello', title: 'Seu primeiro programa', duration: '8 min',
    description: 'Compile e execute um programa Go que imprime uma mensagem no terminal.',
    explanation: 'Todo arquivo Go pertence a um pacote. O pacote main gera um programa executável, e a função main é o ponto de entrada. fmt.Println escreve o valor e termina a linha. O nome do arquivo pode ser qualquer um, mas main.go é uma convenção útil.',
    prompt: 'Troque a mensagem de exemplo por “Olá, Go!” e imprima essa frase no terminal.',
    hint: 'Use fmt.Println dentro de main. A string precisa ficar entre aspas duplas.',
    expectedOutput: 'Olá, Go!',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Ainda não implementei")\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Olá, Go!")\n}',
  }, 'foundation'),
  exercise({
    id: 'variables', title: 'Variáveis e inferência', duration: '10 min',
    description: 'Declare valores com := e use os tipos inferidos por Go.',
    explanation: 'O operador := declara e inicializa uma variável dentro de uma função. Go infere o tipo pelo valor à direita. Use fmt.Printf com %s para string e %d para inteiros. Variáveis locais declaradas precisam ser usadas; isso evita deixar estado esquecido no código.',
    prompt: 'Crie as variáveis nome e idade para Ada, 36, e imprima “Ada tem 36 anos”.',
    hint: 'Use nome := "Ada", idade := 36 e fmt.Printf("%s tem %d anos\\n", nome, idade).',
    expectedOutput: 'Ada tem 36 anos',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tnome := "Pessoa"\n\tidade := 0\n\tfmt.Printf("%s tem %d anos\\n", nome, idade)\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tnome := "Ada"\n\tidade := 36\n\tfmt.Printf("%s tem %d anos\\n", nome, idade)\n}',
  }, 'foundation'),
  exercise({
    id: 'types-constants', title: 'Tipos e constantes', duration: '12 min',
    description: 'Combine constantes, inteiros e conversões explícitas.',
    explanation: 'Go não converte números entre tipos automaticamente. Uma constante numérica sem tipo, como 3.14, pode assumir o tipo necessário no contexto; converter o raio para float64 torna a operação explícita. %.2f formata duas casas decimais.',
    prompt: 'Calcule a área de um círculo de raio 2 usando PI = 3.14 e imprima 12.56.',
    hint: 'A fórmula é PI × raio × raio. Converta raio para float64 antes de multiplicar.',
    expectedOutput: '12.56',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tconst PI = 3.14\n\traio := 2\n\tarea := PI * float64(raio) // TODO: calcule a área completa\n\tfmt.Printf("%.2f\\n", area)\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tconst PI = 3.14\n\traio := 2\n\tarea := PI * float64(raio) * float64(raio)\n\tfmt.Printf("%.2f\\n", area)\n}',
  }, 'foundation'),
  exercise({
    id: 'conditionals', title: 'Decisões com if', duration: '10 min',
    description: 'Use condições para escolher o comportamento do programa.',
    explanation: 'Em Go, if não usa parênteses em volta da condição e as chaves são obrigatórias. else deve ficar na mesma linha da chave que fecha o bloco anterior. É comum inicializar uma variável dentro do if quando ela só é relevante naquela decisão.',
    prompt: 'Verifique se o número 7 é par ou ímpar e imprima “ímpar”.',
    hint: 'Um inteiro é par quando numero%2 == 0.',
    expectedOutput: 'ímpar',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tnumero := 7\n\tif numero%2 == 0 {\n\t\tfmt.Println("TODO")\n\t} else {\n\t\tfmt.Println("TODO")\n\t}\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tnumero := 7\n\tif numero%2 == 0 {\n\t\tfmt.Println("par")\n\t} else {\n\t\tfmt.Println("ímpar")\n\t}\n}',
  }, 'foundation'),
  exercise({
    id: 'loops', title: 'Laços com for', duration: '12 min',
    description: 'Repita uma operação e acumule um resultado.',
    explanation: 'for é o único construtor de laço de Go. Ele pode ter inicialização, condição e pós-execução, como em outras linguagens, ou funcionar como um while. O operador += atualiza o acumulador a cada iteração.',
    prompt: 'Some os números de 1 a 5 e imprima o total 15.',
    hint: 'Complete o corpo do for com total += numero.',
    expectedOutput: '15',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\ttotal := 0\n\tfor numero := 1; numero <= 5; numero++ {\n\t\t// TODO: some o número atual\n\t}\n\tfmt.Println(total)\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\ttotal := 0\n\tfor numero := 1; numero <= 5; numero++ {\n\t\ttotal += numero\n\t}\n\tfmt.Println(total)\n}',
  }, 'foundation'),
  exercise({
    id: 'slices', title: 'Slices e range', duration: '14 min',
    description: 'Percorra uma coleção flexível e calcule a soma dos valores.',
    explanation: 'Arrays têm tamanho fixo; slices são a estrutura usada com mais frequência para sequências. range percorre cada elemento e retorna índice e valor. Se não precisar de um deles, use o identificador _ para descartá-lo.',
    prompt: 'Some os valores do slice [3, 5, 8] e imprima 16.',
    hint: 'Percorra o slice com for _, valor := range valores e some cada valor.',
    expectedOutput: '16',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tvalores := []int{3, 5, 8}\n\ttotal := 0\n\tfor _, valor := range valores {\n\t\t_ = valor // TODO: acumule o valor\n\t}\n\tfmt.Println(total)\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tvalores := []int{3, 5, 8}\n\ttotal := 0\n\tfor _, valor := range valores {\n\t\ttotal += valor\n\t}\n\tfmt.Println(total)\n}',
  }, 'foundation'),
  exercise({
    id: 'maps', title: 'Maps', duration: '12 min',
    description: 'Armazene e consulte valores associados a chaves.',
    explanation: 'Map associa chaves a valores e é criado com make ou com um literal. A leitura de uma chave inexistente devolve o valor zero do tipo, então use o formato valor, ok para distinguir “ausente” de um valor zero válido.',
    prompt: 'Monte um placar em que Go tem 3 pontos e imprima “Go: 3”.',
    hint: 'Crie map[string]int{"Go": 3} e leia a pontuação pela chave "Go".',
    expectedOutput: 'Go: 3',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tplacar := map[string]int{"Go": 0}\n\tfmt.Printf("Go: %d\\n", placar["Go"])\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tplacar := map[string]int{"Go": 3}\n\tfmt.Printf("Go: %d\\n", placar["Go"])\n}',
  }, 'foundation'),
  exercise({
    id: 'functions', title: 'Funções e retornos', duration: '15 min',
    description: 'Declare parâmetros e retorne um resultado com segurança.',
    explanation: 'Parâmetros e resultados declaram seus tipos depois do nome. Funções Go podem retornar mais de um valor; é comum retornar resultado e erro, sem lançar exceções. Aqui o boolean indica explicitamente se a divisão foi válida.',
    prompt: 'Implemente dividir para 10 ÷ 2 e mostre “5 true”.',
    hint: 'Retorne quociente e true quando divisor não for zero.',
    expectedOutput: '5 true',
    code: 'package main\n\nimport "fmt"\n\nfunc dividir(a, b int) (int, bool) {\n\treturn 0, false // TODO\n}\n\nfunc main() {\n\tresultado, valido := dividir(10, 2)\n\tfmt.Println(resultado, valido)\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc dividir(a, b int) (int, bool) {\n\tif b == 0 {\n\t\treturn 0, false\n\t}\n\treturn a / b, true\n}\n\nfunc main() {\n\tresultado, valido := dividir(10, 2)\n\tfmt.Println(resultado, valido)\n}',
  }, 'foundation'),
  exercise({
    id: 'structs-methods', title: 'Structs e métodos', duration: '16 min',
    description: 'Modele dados próprios e associe comportamento a um tipo.',
    explanation: 'struct agrupa campos relacionados. Métodos são funções associadas a um tipo por meio de um receiver. Um receiver ponteiro (*T) permite alterar a mesma instância sem copiar a struct.',
    prompt: 'Implemente concluir para marcar a tarefa como feita e imprimir true.',
    hint: 'Use um receiver ponteiro: func (t *Tarefa) concluir().',
    expectedOutput: 'true',
    code: 'package main\n\nimport "fmt"\n\ntype Tarefa struct {\n\tTitulo string\n\tConcluida bool\n}\n\nfunc (t *Tarefa) concluir() {\n\t// TODO: atualize Concluida\n}\n\nfunc main() {\n\ttarefa := Tarefa{Titulo: "Estudar Go"}\n\ttarefa.concluir()\n\tfmt.Println(tarefa.Concluida)\n}',
    solution: 'package main\n\nimport "fmt"\n\ntype Tarefa struct {\n\tTitulo string\n\tConcluida bool\n}\n\nfunc (t *Tarefa) concluir() {\n\tt.Concluida = true\n}\n\nfunc main() {\n\ttarefa := Tarefa{Titulo: "Estudar Go"}\n\ttarefa.concluir()\n\tfmt.Println(tarefa.Concluida)\n}',
  }, 'foundation'),
  exercise({
    id: 'interfaces', title: 'Interfaces', duration: '18 min',
    description: 'Descreva comportamentos e aceite tipos que os implementam.',
    explanation: 'Uma interface em Go é implementada implicitamente: um tipo satisfaz a interface quando possui os métodos exigidos. Isso permite que funções dependam de comportamento em vez de uma classe base ou declaração explícita de implementação.',
    prompt: 'Faça Retangulo implementar Area e imprima a área 24 para lados 4 e 6.',
    hint: 'Adicione func (r Retangulo) Area() int e retorne largura × altura.',
    expectedOutput: '24',
    code: 'package main\n\nimport "fmt"\n\ntype Medivel interface {\n\tArea() int\n}\n\ntype Retangulo struct {\n\tLargura, Altura int\n}\n\nfunc (r Retangulo) Area() int {\n\treturn 0 // TODO\n}\n\nfunc imprimirArea(m Medivel) { fmt.Println(m.Area()) }\n\nfunc main() { imprimirArea(Retangulo{4, 6}) }',
    solution: 'package main\n\nimport "fmt"\n\ntype Medivel interface {\n\tArea() int\n}\n\ntype Retangulo struct {\n\tLargura, Altura int\n}\n\nfunc (r Retangulo) Area() int {\n\treturn r.Largura * r.Altura\n}\n\nfunc imprimirArea(m Medivel) { fmt.Println(m.Area()) }\n\nfunc main() { imprimirArea(Retangulo{4, 6}) }',
  }, 'foundation'),
  exercise({
    id: 'errors', title: 'Erros explícitos', duration: '16 min',
    description: 'Retorne erros como valores e trate cada resultado no chamador.',
    explanation: 'Erros são valores que fazem parte do retorno da função. O chamador escolhe como reagir. Aqui usamos errors.New para um erro simples; em aplicações reais, fmt.Errorf com %w permite adicionar contexto e ainda preservar a causa para errors.Is.',
    prompt: 'Complete divisão para retornar 5 sem erro quando 10 é dividido por 2.',
    hint: 'A assinatura já retorna (int, error); para sucesso, retorne o quociente e nil.',
    expectedOutput: '5',
    code: 'package main\n\nimport (\n\t"errors"\n\t"fmt"\n)\n\nfunc dividir(a, b int) (int, error) {\n\tif b == 0 { return 0, errors.New("divisor zero") }\n\treturn 0, nil // TODO\n}\n\nfunc main() {\n\tvalor, err := dividir(10, 2)\n\tif err != nil { fmt.Println(err); return }\n\tfmt.Println(valor)\n}',
    solution: 'package main\n\nimport (\n\t"errors"\n\t"fmt"\n)\n\nfunc dividir(a, b int) (int, error) {\n\tif b == 0 { return 0, errors.New("divisor zero") }\n\treturn a / b, nil\n}\n\nfunc main() {\n\tvalor, err := dividir(10, 2)\n\tif err != nil { fmt.Println(err); return }\n\tfmt.Println(valor)\n}',
  }, 'foundation'),
  exercise({
    id: 'json', title: 'JSON e structs', duration: '18 min',
    description: 'Converta tipos Go para JSON com a biblioteca padrão.',
    explanation: 'encoding/json serializa campos exportados (com inicial maiúscula). Tags `json:"name"` definem os nomes no JSON. json.Marshal devolve os bytes codificados e um erro, que deve ser tratado antes de usar o resultado.',
    prompt: 'Gere o JSON de Ada, 36, com as chaves name e age, sem espaços extras.',
    hint: 'Adicione as tags json:"name" e json:"age" aos campos da struct.',
    expectedOutput: '{"name":"Ada","age":36}',
    code: ["package main", "", "import (", '\t"encoding/json"', '\t"fmt"', ")", "", "type Pessoa struct {", '\tNome string `json:"nome"`', '\tIdade int `json:"idade"`', "}", "", "func main() {", '\tpessoa := Pessoa{Nome: "Ada", Idade: 36}', "\tdados, err := json.Marshal(pessoa)", "\tif err != nil { panic(err) }", "\tfmt.Println(string(dados))", "}"].join("\n"),
    solution: ["package main", "", "import (", '\t"encoding/json"', '\t"fmt"', ")", "", "type Pessoa struct {", '\tNome string `json:"name"`', '\tIdade int `json:"age"`', "}", "", "func main() {", '\tpessoa := Pessoa{Nome: "Ada", Idade: 36}', "\tdados, err := json.Marshal(pessoa)", "\tif err != nil { panic(err) }", "\tfmt.Println(string(dados))", "}"].join("\n"),
  }, 'foundation'),
  exercise({
    id: 'goroutines', title: 'Goroutines e channels', duration: '20 min',
    description: 'Execute trabalho concorrente e sincronize resultados com channels.',
    explanation: 'Uma goroutine é iniciada com go e tem custo baixo. Channels transferem valores entre goroutines; o channel com buffer deste exemplo guarda duas respostas antes de serem lidas. O programa só termina depois de receber as duas, evitando deixar trabalho sem aguardar.',
    prompt: 'Calcule 2² e 3² em goroutines, envie os resultados por um channel e imprima a soma 13.',
    hint: 'Use make(chan int, 2), envie cada quadrado de uma goroutine e receba duas vezes.',
    expectedOutput: '13',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tresultados := make(chan int, 2)\n\t// TODO: envie os quadrados de 2 e 3 usando goroutines\n\tresultados <- 0\n\tresultados <- 0\n\tprimeiro := <-resultados\n\tsegundo := <-resultados\n\tfmt.Println(primeiro + segundo)\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tresultados := make(chan int, 2)\n\tgo func() { resultados <- 2 * 2 }()\n\tgo func() { resultados <- 3 * 3 }()\n\tprimeiro := <-resultados\n\tsegundo := <-resultados\n\tfmt.Println(primeiro + segundo)\n}',
  }, 'foundation'),
  exercise({
    id: 'context', title: 'Cancelamento com context', duration: '18 min',
    description: 'Propague cancelamento para interromper operações em andamento.',
    explanation: 'context.Context carrega cancelamento, deadlines e valores de escopo de uma requisição. Funções que fazem I/O normalmente recebem context como primeiro argumento. Ao cancelar, o sinal fica disponível em ctx.Done(), que pode ser observado com select.',
    prompt: 'Cancele o contexto e detecte o cancelamento para imprimir “cancelado”.',
    hint: 'Chame cancel() antes do select e leia o channel ctx.Done().',
    expectedOutput: 'cancelado',
    code: 'package main\n\nimport (\n\t"context"\n\t"fmt"\n)\n\nfunc main() {\n\tctx, cancel := context.WithCancel(context.Background())\n\tdefer cancel()\n\t// TODO: cancele e trate ctx.Done()\n\tselect {\n\tcase <-ctx.Done(): fmt.Println("cancelado")\n\tdefault: fmt.Println("ainda ativo")\n\t}\n}',
    solution: 'package main\n\nimport (\n\t"context"\n\t"fmt"\n)\n\nfunc main() {\n\tctx, cancel := context.WithCancel(context.Background())\n\tdefer cancel()\n\tcancel()\n\tselect {\n\tcase <-ctx.Done(): fmt.Println("cancelado")\n\tdefault: fmt.Println("ainda ativo")\n\t}\n}',
  }, 'foundation'),
]

const sprint: Lesson[] = [
  exercise({
    id: 'sprint-short-declaration', title: 'Declaração curta := e atribuição =', duration: '10 min',
    description: 'Diferencie criar uma variável com inferência de tipo e atualizar uma variável existente.',
    explanation: '`nome := "Go"` declara uma variável local e deixa o compilador inferir `string`; `nome = "Ada"` apenas atribui um novo valor a uma variável já declarada. `:=` só pode ser usado dentro de funções. Use `var nome string` quando quiser declarar sem inicializador ou em escopo de pacote. Em `valor, err := chamada()`, o operador pode reutilizar variáveis existentes no mesmo escopo se pelo menos uma variável for nova. Cuidado: dentro de um bloco, `:=` pode criar uma variável local que sombreia outra de mesmo nome.',
    prompt: 'Declare nome como “Go” com :=, altere para “Ada” com = e imprima “string Ada”.',
    hint: 'Use fmt.Printf("%T %s\\n", nome, nome) para mostrar o tipo inferido e o valor.',
    expectedOutput: 'string Ada',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tnome := "Go"\n\tnome = "Go" // TODO: atribua Ada sem declarar outra variável\n\tfmt.Printf("%T %s\\n", nome, nome)\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tnome := "Go"\n\tnome = "Ada"\n\tfmt.Printf("%T %s\\n", nome, nome)\n}',
  }, 'sprint'),
  exercise({
    id: 'sprint-explicit-conversion', title: 'Conversões numéricas são explícitas', duration: '8 min',
    description: 'Converta tipos numéricos intencionalmente; Go não os mistura automaticamente.',
    explanation: 'Go não converte variáveis numéricas implicitamente, mesmo quando a conversão parece segura. Escreva `float64(unidades)` ou `int64(valor)` no ponto da conversão. A conversão pode perder precisão ou faixa, então valide limites quando o dado vier de entrada externa. Conversão não é o mesmo que parsing textual: para texto, use funções como strconv.Atoi.',
    prompt: 'Converta 12 unidades para float64, multiplique por 2.5 e imprima 30.',
    hint: 'O cast explícito tem a forma float64(unidades).', expectedOutput: '30',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tunidades := 12\n\tpreco := 2.5\n\t_ = unidades // TODO: converta e calcule o total\n\tfmt.Println(preco)\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tunidades := 12\n\tpreco := 2.5\n\ttotal := float64(unidades) * preco\n\tfmt.Println(total)\n}',
  }, 'sprint'),
  exercise({
    id: 'sprint-for-only-loop', title: 'for é o único laço de Go', duration: '8 min',
    description: 'Traduza for, while e iteração de coleções para as formas de loop de Go.',
    explanation: 'Go não tem `while` nem `do while`: use `for condição` para repetir enquanto a condição for verdadeira, ou `for init; condição; pós` para o loop clássico. Use `for range` para percorrer slices, maps, strings e channels. Diferente de C/Java, `switch` não cai para o próximo case automaticamente; `fallthrough` é explícito e raro.',
    prompt: 'Use um loop for para imprimir 0, 1 e 2, cada número em uma linha.',
    hint: 'Comece em zero e continue enquanto o contador for menor que 3.', expectedOutput: '0\n1\n2',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfor i := 0; i < 2; i++ { // TODO: percorra também o valor 2\n\t\tfmt.Println(i)\n\t}\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfor i := 0; i < 3; i++ {\n\t\tfmt.Println(i)\n\t}\n}',
  }, 'sprint'),
  exercise({
    id: 'sprint-zero-values', title: 'Zero values e convenções', duration: '8 min',
    description: 'Aprenda os defaults da linguagem e reconheça código Go idiomático.',
    explanation: 'Variáveis Go sempre começam com um zero value: 0 para números, false para bool, string vazia para texto e nil para ponteiros, slices, maps, funções, channels e interfaces. Em vez de construtores obrigatórios para tudo, tipos bem desenhados podem ser úteis desde seu estado zero.',
    prompt: 'Declare um int, um bool e um slice sem inicializá-los. Imprima “0 false 0”.',
    hint: 'Use var contador int, var habilitado bool e var nomes []string.',
    expectedOutput: '0 false 0',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: use os zero values em vez destes valores explícitos\n\tcontador := 1\n\thabilitado := true\n\tnomes := []string{"Go"}\n\tfmt.Println(contador, habilitado, len(nomes))\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tvar contador int\n\tvar habilitado bool\n\tvar nomes []string\n\tfmt.Println(contador, habilitado, len(nomes))\n}',
  }, 'sprint'),
  exercise({
    id: 'sprint-errors', title: 'Interfaces e erros compostos', duration: '12 min',
    description: 'Use contratos pequenos e preserve a causa de um erro ao adicionar contexto.',
    explanation: 'Interfaces pequenas expressam capacidade; errors.Is percorre uma cadeia de erros para localizar uma causa. O verbo %w de fmt.Errorf envolve o erro original sem perdê-lo. Esse padrão substitui hierarquias de exceção e favorece dependências simples entre pacotes.',
    prompt: 'Envolva ErrNaoEncontrado com contexto e confirme errors.Is, imprimindo true.',
    hint: 'Retorne fmt.Errorf("consultar usuário: %w", ErrNaoEncontrado).',
    expectedOutput: 'true',
    code: 'package main\n\nimport (\n\t"errors"\n\t"fmt"\n)\n\nvar ErrNaoEncontrado = errors.New("não encontrado")\n\nfunc consultar() error {\n\treturn errors.New("TODO")\n}\n\nfunc main() { fmt.Println(errors.Is(consultar(), ErrNaoEncontrado)) }',
    solution: 'package main\n\nimport (\n\t"errors"\n\t"fmt"\n)\n\nvar ErrNaoEncontrado = errors.New("não encontrado")\n\nfunc consultar() error {\n\treturn fmt.Errorf("consultar usuário: %w", ErrNaoEncontrado)\n}\n\nfunc main() { fmt.Println(errors.Is(consultar(), ErrNaoEncontrado)) }',
  }, 'sprint'),
  exercise({
    id: 'sprint-generics', title: 'Generics sem exagero', duration: '12 min',
    description: 'Crie uma função genérica reutilizável quando o algoritmo não depende do tipo concreto.',
    explanation: 'Generics permitem expressar algoritmos sobre conjuntos de tipos com constraints. Use-os quando reduzem duplicação real; interfaces continuam sendo uma escolha melhor para polimorfismo comportamental. O compilador valida os tipos usados em cada instanciação.',
    prompt: 'Complete Map para dobrar [1, 2, 3] e imprimir [2 4 6].',
    hint: 'Crie um slice de saída do tipo U e aplique transform para cada item de entrada.',
    expectedOutput: '[2 4 6]',
    code: 'package main\n\nimport "fmt"\n\nfunc Map[T any, U any](items []T, transform func(T) U) []U {\n\t// TODO: transforme cada item e retorne o novo slice\n\treturn nil\n}\n\nfunc main() {\n\tdobros := Map([]int{1, 2, 3}, func(n int) int { return n * 2 })\n\tfmt.Println(dobros)\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc Map[T any, U any](items []T, transform func(T) U) []U {\n\tresult := make([]U, 0, len(items))\n\tfor _, item := range items { result = append(result, transform(item)) }\n\treturn result\n}\n\nfunc main() {\n\tdobros := Map([]int{1, 2, 3}, func(n int) int { return n * 2 })\n\tfmt.Println(dobros)\n}',
  }, 'sprint'),
  exercise({
    id: 'sprint-concurrency', title: 'Concorrência estruturada', duration: '15 min',
    description: 'Coordene trabalho paralelo sem perder resultados nem criar goroutines órfãs.',
    explanation: 'Channels tornam a passagem de resultados explícita. Um buffer dimensionado para o número de workers permite que cada goroutine publique o resultado sem depender da ordem de leitura. Em serviços reais, combine cancelamento com context e sincronização com errgroup ou sync.WaitGroup quando o trabalho puder falhar.',
    prompt: 'Calcule os quadrados de 2, 3 e 4 em goroutines e some os resultados: 29.',
    hint: 'Capture cada valor do loop com n := n; o channel precisa de buffer 3.',
    expectedOutput: '29',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tnumeros := []int{2, 3, 4}\n\tresultados := make(chan int, len(numeros))\n\t// TODO: envie cada quadrado por uma goroutine\n\tresultados <- 0\n\tresultados <- 0\n\tresultados <- 0\n\ttotal := 0\n\tfor range numeros { total += <-resultados }\n\tfmt.Println(total)\n}',
    solution: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tnumeros := []int{2, 3, 4}\n\tresultados := make(chan int, len(numeros))\n\tfor _, numero := range numeros {\n\t\tn := numero\n\t\tgo func() { resultados <- n * n }()\n\t}\n\ttotal := 0\n\tfor range numeros { total += <-resultados }\n\tfmt.Println(total)\n}',
  }, 'sprint'),
  exercise({
    id: 'sprint-http', title: 'HTTP com a biblioteca padrão', duration: '16 min',
    description: 'Implemente e teste um handler HTTP usando net/http e httptest.',
    explanation: 'net/http fornece interfaces pequenas para handlers e roteadores. httptest permite exercitar um handler sem abrir uma porta real. Em produção, handlers recebem *http.Request, de onde podem obter o context da requisição, e escrevem status e corpo no ResponseWriter.',
    prompt: 'Implemente GET /health para responder “ok” e imprima “200 ok” no teste local.',
    hint: 'Registre mux.HandleFunc("GET /health", ...) e use httptest.NewRecorder para capturar a resposta.',
    expectedOutput: '200 ok',
    code: 'package main\n\nimport (\n\t"fmt"\n\t"net/http"\n\t"net/http/httptest"\n)\n\nfunc main() {\n\tmux := http.NewServeMux()\n\tmux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {\n\t\tfmt.Fprint(w, "TODO")\n\t})\n\trecorder := httptest.NewRecorder()\n\tmux.ServeHTTP(recorder, httptest.NewRequest("GET", "/health", nil))\n\tfmt.Printf("%d %s\\n", recorder.Code, recorder.Body.String())\n}',
    solution: 'package main\n\nimport (\n\t"fmt"\n\t"net/http"\n\t"net/http/httptest"\n)\n\nfunc main() {\n\tmux := http.NewServeMux()\n\tmux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {\n\t\tfmt.Fprint(w, "ok")\n\t})\n\trecorder := httptest.NewRecorder()\n\tmux.ServeHTTP(recorder, httptest.NewRequest("GET", "/health", nil))\n\tfmt.Printf("%d %s\\n", recorder.Code, recorder.Body.String())\n}',
  }, 'sprint'),
  exercise({
    id: 'sprint-tooling', title: 'Tooling e alocação', duration: '12 min',
    description: 'Aplique gofmt e escolha estruturas adequadas para reduzir alocações evitáveis.',
    explanation: 'gofmt padroniza a formatação e faz parte do fluxo normal de qualquer projeto Go. strings.Builder acumula texto sem criar uma nova string a cada concatenação; Grow pode reservar capacidade quando o tamanho final é conhecido. Antes de otimizar, meça com benchmarks e pprof.',
    prompt: 'Una os fragmentos go, fast e typed com hífens usando strings.Builder.',
    hint: 'Percorra o slice, escreva o hífen antes de cada item após o primeiro e use WriteString.',
    expectedOutput: 'go-fast-typed',
    code: "package main\n\nimport (\n\t\"fmt\"\n\t\"strings\"\n)\n\nfunc main() {\n\tparts := []string{\"go\", \"fast\", \"typed\"}\n\tvar builder strings.Builder\n\t_ = parts // TODO: junte os fragmentos com hífens\n\tfmt.Println(\"TODO\", builder.String())\n}",
    solution: 'package main\n\nimport (\n\t"fmt"\n\t"strings"\n)\n\nfunc main() {\n\tparts := []string{"go", "fast", "typed"}\n\tvar builder strings.Builder\n\tfor i, part := range parts {\n\t\tif i > 0 { builder.WriteByte(\'-\') }\n\t\tbuilder.WriteString(part)\n\t}\n\tfmt.Println(builder.String())\n}',
  }, 'sprint'),
]

const rawModules: Module[] = [
  { title: 'Primeiros passos', summary: 'Sintaxe essencial e fluxo de controle.', track: 'foundation', lessons: foundation.slice(0, 5) },
  { title: 'Coleções e dados', summary: 'Trabalhe com slices, maps e JSON.', track: 'foundation', lessons: foundation.slice(5, 7).concat(foundation[11]) },
  { title: 'Funções e modelagem', summary: 'Funções, structs, interfaces e erros.', track: 'foundation', lessons: foundation.slice(7, 11) },
  { title: 'Concorrência', summary: 'Goroutines, channels e cancelamento.', track: 'foundation', lessons: foundation.slice(12, 14) },
  ...extendedModules,
  ...applicationModules,
  ...idiomModules,
  ...specializedModules,
  ...ecosystemModules,
  ...productionModules,
  ...architectureModules,
  ...profilingModules,
  ...deliveryModules,
  ...kubernetesModules,
  ...seniorEngineeringModules,
  { title: 'Atalhos idiomáticos para quem já programa', summary: 'Zero values, interfaces, generics, concorrência, HTTP e tooling em Go.', track: 'sprint', lessons: sprint },
  ...sprintModules,
]

const moduleTitles = rawModules.map(module => module.title)
if (new Set(moduleTitles).size !== moduleTitles.length) throw new Error('O currículo contém títulos de módulo duplicados.')
const unmappedModules = moduleTitles.filter(title => !moduleCurriculum[title])
const unusedCurriculumEntries = Object.keys(moduleCurriculum).filter(title => !moduleTitles.includes(title))
if (unmappedModules.length || unusedCurriculumEntries.length) {
  throw new Error(`Mapa curricular inconsistente. Sem metadados: ${unmappedModules.join(', ')}. Sem módulo: ${unusedCurriculumEntries.join(', ')}.`)
}

const modules = rawModules.map(module => ({ ...module, ...moduleCurriculum[module.title] }))
const officialResourceHosts = new Set(['go.dev', 'pkg.go.dev'])
for (const module of modules) {
  if (!module.prerequisites.length || !module.outcomes.length || !module.resources.length) {
    throw new Error(`O módulo “${module.title}” precisa declarar pré-requisitos, resultados e referências.`)
  }
  for (const resource of module.resources) {
    const url = new URL(resource.url)
    if (url.protocol !== 'https:' || !officialResourceHosts.has(url.hostname)) {
      throw new Error(`Referência fora da documentação oficial em “${module.title}”: ${resource.url}`)
    }
  }
}
const externalPrerequisites = new Set(['Nenhum: comece aqui', 'Experiência com programação', 'Experiência com programação em outra linguagem'])
for (const module of modules) {
  const path = module.track === 'sprint' ? modules.filter(item => item.track === 'sprint') : modules.filter(item => item.track !== 'sprint')
  const moduleIndex = path.findIndex(item => item.title === module.title)
  for (const prerequisite of module.prerequisites) {
    const prerequisiteTitle = prerequisite.replace(/\.$/, '')
    if (externalPrerequisites.has(prerequisiteTitle)) continue
    const prerequisiteIndex = path.findIndex(item => item.title === prerequisiteTitle)
    if (prerequisiteIndex < 0) throw new Error(`Pré-requisito “${prerequisite}” de “${module.title}” não existe nesta trilha.`)
    if (prerequisiteIndex >= moduleIndex) throw new Error(`Pré-requisito “${prerequisite}” precisa aparecer antes de “${module.title}”.`)
  }
}
const beginnerModuleOrder = modules.filter(module => module.track !== 'sprint').map(module => module.title)
for (const project of capstoneProjects) {
  if (project.recommendedAfter.length === 0) throw new Error(`O projeto “${project.title}” não aponta para módulos de preparação.`)
  let lastIndex = -1
  for (const prerequisite of project.recommendedAfter) {
    const prerequisiteIndex = beginnerModuleOrder.indexOf(prerequisite)
    if (prerequisiteIndex < 0) throw new Error(`Módulo recomendado “${prerequisite}” do projeto “${project.title}” não existe no caminho do zero.`)
    if (prerequisiteIndex <= lastIndex) throw new Error(`Os módulos recomendados para “${project.title}” estão fora de ordem.`)
    lastIndex = prerequisiteIndex
  }
}

export const goCourse: Course = {
  id: 'go-fundamentos',
  title: 'Go: fundamentos e prática profissional',
  level: 'DO ZERO À PRÁTICA PROFISSIONAL',
  projects: capstoneProjects,
  modules,
}

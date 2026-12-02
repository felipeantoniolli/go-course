import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cache = new Map()

function loadTypeScript(relativePath) {
  const filename = resolve(root, relativePath.endsWith('.ts') ? relativePath : `${relativePath}.ts`)
  if (cache.has(filename)) return cache.get(filename).exports

  const module = { exports: {} }
  cache.set(filename, module)
  const source = readFileSync(filename, 'utf8')
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: filename,
  }).outputText
  const localRequire = specifier => {
    if (!specifier.startsWith('.')) throw new Error(`Unexpected dependency in course data: ${specifier}`)
    return loadTypeScript(resolve(dirname(filename), specifier).slice(root.length + 1))
  }
  new Function('require', 'module', 'exports', js)(localRequire, module, module.exports)
  return module.exports
}

const { goCourse } = loadTypeScript('src/data/course.ts')
const lessons = goCourse.modules.flatMap(module => module.lessons)
const duplicateIDs = lessons.map(lesson => lesson.id).filter((id, index, all) => all.indexOf(id) !== index)
if (duplicateIDs.length) throw new Error(`Duplicate lesson IDs: ${[...new Set(duplicateIDs)].join(', ')}`)

const endpoint = process.env.GOCOURSE_EXECUTE_URL || 'http://localhost:3001/api/v1/playground/execute'
const failures = []
const checks = lessons.flatMap(lesson => [
  { lesson, kind: 'starter', code: lesson.code },
  { lesson, kind: 'solution', code: lesson.solution },
])
let cursor = 0
async function worker() {
  while (cursor < checks.length) {
    const check = checks[cursor++]
    const { lesson, kind, code } = check
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
        signal: AbortSignal.timeout(20000),
      })
      const result = await response.json()
      const compileError = result.compile_errors || result.errors || result.error
      const output = (result.output || '').trim()
      if (!response.ok || compileError) {
        failures.push({ title: lesson.title, kind, error: compileError || `HTTP ${response.status}` })
      } else if (kind === 'starter' && !output) {
        failures.push({ title: lesson.title, kind, error: 'O starter compilou, mas não produziu saída.' })
      } else if (kind === 'solution' && output !== lesson.expectedOutput.trim()) {
        failures.push({ title: lesson.title, kind, error: `Esperado ${JSON.stringify(lesson.expectedOutput)}, recebido ${JSON.stringify(output)}` })
      }
    } catch (error) {
      failures.push({ title: lesson.title, kind, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

await Promise.all([worker(), worker()])
for (const failure of failures) console.error(`FAIL ${failure.kind} · ${failure.title}: ${failure.error}`)
const starterFailures = failures.filter(failure => failure.kind === 'starter').length
const solutionFailures = failures.filter(failure => failure.kind === 'solution').length
console.log(`${lessons.length - starterFailures}/${lessons.length} starters compilaram e produziram saída.`)
console.log(`${lessons.length - solutionFailures}/${lessons.length} soluções passaram no compilador e saída esperada.`)
if (failures.length) process.exitCode = 1

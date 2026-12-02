import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle, ArrowRight, ArrowUpRight, BookOpen, CheckCircle2,
  ChevronDown, ChevronRight, Circle, Clock3, Code2, Copy, GraduationCap,
  LogOut, Menu, Play, RotateCcw, Sparkles, Terminal,
} from 'lucide-react'
import { goCourse } from './data/course'
import { seniorGuide } from './data/senior-guide'
import { seniorReadiness } from './data/senior-readiness'
import type { Lesson } from './domain/course'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Result = { output?: string; compile_errors?: string; errors?: string; error?: string }
type Session = { token: string; user: { id: string; email: string; display_name: string } }
const flatLessons = goCourse.modules.flatMap(module => module.lessons)
const beginnerModules = goCourse.modules.filter(module => module.track !== 'sprint')
const experiencedModules = goCourse.modules.filter(module => module.track === 'sprint')
const beginnerPathLessons = beginnerModules.flatMap(module => module.lessons)
const experiencedPathLessons = experiencedModules.flatMap(module => module.lessons)
const formatDuration = (minutes: number) => `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`
const courseDuration = (lessons: Lesson[]) => formatDuration(lessons.reduce((total, item) => total + Number.parseInt(item.duration, 10), 0))

function App() {
  const [lesson, setLesson] = useState<Lesson>(flatLessons[0])
  const [code, setCode] = useState(lesson.code)
  const [output, setOutput] = useState('')
  const [runState, setRunState] = useState<'idle' | 'running' | 'success' | 'incomplete' | 'error'>('idle')
  const [done, setDone] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('golearn-done') || '[]') as string[] } catch { return [] }
  })
  const [openModules, setOpenModules] = useState<string[]>([goCourse.modules[0].title])
  const [learningPath, setLearningPath] = useState<'beginner' | 'experienced'>('beginner')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [hintOpen, setHintOpen] = useState(false)
  const [solutionOpen, setSolutionOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [user, setUser] = useState(localStorage.getItem('golearn-user') || '')
  const [token, setToken] = useState(localStorage.getItem('golearn-token') || '')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register')
  const [authError, setAuthError] = useState('')
  const [copied, setCopied] = useState(false)
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const activeModule = goCourse.modules.find(module => module.lessons.some(item => item.id === lesson.id))!
  const moduleLessonIndex = activeModule.lessons.findIndex(item => item.id === lesson.id)
  const visibleModules = useMemo(() => learningPath === 'experienced' ? experiencedModules : beginnerModules, [learningPath])
  const visibleLessons = useMemo(() => visibleModules.flatMap(module => module.lessons), [visibleModules])
  const pathLessonIndex = visibleLessons.findIndex(item => item.id === lesson.id)
  const nextLesson = visibleLessons[(pathLessonIndex + 1) % visibleLessons.length]
  const doneInPath = visibleLessons.filter(item => done.includes(item.id)).length
  const percent = visibleLessons.length ? Math.round(doneInPath / visibleLessons.length * 100) : 0

  useEffect(() => {
    if (!token) return
    fetch(`/api/v1/progress/${goCourse.id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => {
        const merged = [...new Set([...done, ...(Array.isArray(data.lesson_ids) ? data.lesson_ids : [])])]
        setDone(merged); localStorage.setItem('golearn-done', JSON.stringify(merged))
      })
      .catch(() => {
        localStorage.removeItem('golearn-token')
        localStorage.removeItem('golearn-user')
        setToken(''); setUser('')
      })
  }, [token])

  function chooseLesson(next: Lesson) {
    setLesson(next); setCode(next.code); setOutput(''); setRunState('idle'); setSidebarOpen(false); setHintOpen(false); setSolutionOpen(false)
  }

  function switchPath(path: 'beginner' | 'experienced') {
    setLearningPath(path)
    const modules = path === 'experienced' ? experiencedModules : beginnerModules
    const firstModule = modules[0]
    setOpenModules(path === 'experienced' ? modules.map(module => module.title) : firstModule ? [firstModule.title] : [])
    if (firstModule?.lessons[0]) chooseLesson(firstModule.lessons[0])
  }

  async function runCode() {
    setRunState('running'); setOutput('')
    try {
      const response = await fetch('/api/v1/playground/execute', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }),
      })
      const result = await response.json() as Result
      if (!response.ok) throw new Error(result.error || 'O serviço de execução não respondeu corretamente.')
      const errors = result.compile_errors || result.errors
      if (errors) {
        setOutput(errors); setRunState('error'); return
      }
      const actualOutput = (result.output ?? '').trim()
      setOutput(result.output ?? '')
      if (actualOutput !== lesson.expectedOutput.trim()) {
        setRunState('incomplete')
        return
      }
      setRunState('success')
      const completed = [...new Set([...done, lesson.id])]
      setDone(completed); localStorage.setItem('golearn-done', JSON.stringify(completed))
      if (token) {
        fetch(`/api/v1/progress/${goCourse.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ lesson_ids: completed }),
        }).catch(() => {})
      }
    } catch (error) {
      setOutput(error instanceof Error ? error.message : 'Falha ao executar este programa.')
      setRunState('error')
    }
  }

  function editCode(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault(); void runCode(); return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      const target = event.currentTarget
      const start = target.selectionStart, end = target.selectionEnd
      const next = `${code.slice(0, start)}  ${code.slice(end)}`
      setCode(next)
      requestAnimationFrame(() => { target.selectionStart = target.selectionEnd = start + 2 })
    }
  }

  async function copyCode() {
    await navigator.clipboard.writeText(code)
    setCopied(true); window.setTimeout(() => setCopied(false), 1400)
  }

  async function submitAuth(event: React.FormEvent) {
    event.preventDefault(); setAuthError('')
    try {
      const response = await fetch(`/api/v1/auth/${authMode}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }),
      })
      const data = await response.json() as Session & { error?: string }
      if (!response.ok) throw new Error(data.error || 'Não foi possível entrar.')
      localStorage.setItem('golearn-token', data.token)
      localStorage.setItem('golearn-user', data.user.display_name)
      setToken(data.token); setUser(data.user.display_name); setAuthOpen(false); setPassword('')
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Falha de conexão com a API.')
    }
  }

  function logout() {
    localStorage.removeItem('golearn-token'); localStorage.removeItem('golearn-user')
    setToken(''); setUser(''); setDone([])
  }

  function lessonList() {
    return <div className="space-y-5">
      {visibleModules.map((module, moduleIndex) => <Collapsible
        key={module.title}
        open={openModules.includes(module.title)}
        onOpenChange={open => setOpenModules(current => open ? [...current, module.title] : current.filter(title => title !== module.title))}
      >
        <CollapsibleTrigger className="group flex w-full items-center gap-2.5 px-2 py-2 text-left">
          <span className="font-mono text-[10px] text-muted-foreground">{String(moduleIndex + 1).padStart(2, '0')}</span>
          <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-foreground">{module.title}</span><span className="mt-0.5 block text-[9px] leading-snug text-muted-foreground">{module.summary} · {module.lessons.length} exercícios</span></span>
          <Badge variant={module.track === 'sprint' ? 'default' : module.track === 'advanced' ? 'secondary' : 'outline'} className="h-5 px-1.5 text-[8px]">{module.track === 'sprint' ? 'RÁPIDA' : module.track === 'advanced' ? 'AVANÇADO' : 'BASE'}</Badge>
          <ChevronDown className="size-3.5 text-muted-foreground transition-transform group-data-[state=closed]:-rotate-90" />
        </CollapsibleTrigger>
        <CollapsibleContent className="ml-3 border-l border-border pl-2 pt-1">
          <details className="mb-2 rounded-md bg-muted/50 px-2.5 py-2">
            <summary className="cursor-pointer list-none text-[9px] font-semibold text-foreground">{module.stage} · pré-requisitos e resultados</summary>
            <div className="mt-2 space-y-2 border-t pt-2">
              <div><p className="mb-1 text-[8px] font-semibold uppercase tracking-wider text-muted-foreground">Antes de começar</p><ul className="list-disc space-y-0.5 pl-3 text-[9px] leading-relaxed text-muted-foreground">{module.prerequisites.map(item => <li key={item}>{item}</li>)}</ul></div>
              <div><p className="mb-1 text-[8px] font-semibold uppercase tracking-wider text-muted-foreground">Ao terminar, você consegue</p><ul className="list-disc space-y-0.5 pl-3 text-[9px] leading-relaxed text-muted-foreground">{module.outcomes.map(item => <li key={item}>{item}</li>)}</ul></div>
              <div><p className="mb-1 text-[8px] font-semibold uppercase tracking-wider text-muted-foreground">Tutoriais e referência oficial</p><ul className="space-y-0.5">{module.resources.map(resource => <li key={resource.url}><a href={resource.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1 text-[9px] leading-relaxed text-primary hover:underline"><span>{resource.title}</span><ArrowUpRight className="mt-0.5 size-2.5 shrink-0" /></a></li>)}</ul></div>
            </div>
          </details>
          {module.lessons.map(item => {
            const selected = lesson.id === item.id
            const complete = done.includes(item.id)
            return <button key={item.id} onClick={() => chooseLesson(item)} className={`group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-left transition-colors ${selected ? 'bg-primary/8 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
              {complete ? <CheckCircle2 className="size-4 shrink-0 text-primary" /> : <Circle className={`size-4 shrink-0 ${selected ? 'text-primary' : 'text-border group-hover:text-muted-foreground'}`} />}
              <span className={`min-w-0 flex-1 truncate text-[11px] ${selected ? 'font-semibold' : ''}`}>{item.title}</span>
              <span className="shrink-0 text-[9px] tabular-nums text-muted-foreground">{item.duration}</span>
            </button>
          })}
        </CollapsibleContent>
      </Collapsible>)}
    </div>
  }

  return <div className="relative min-h-screen bg-background text-foreground">
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-white/95 px-4 backdrop-blur lg:px-7">
      <div className="flex items-center gap-9">
        <Button variant="ghost" size="icon" className="size-9 shrink-0" onClick={() => setSidebarOpen(open => !open)} aria-label={sidebarOpen ? 'Fechar lista de exercícios' : 'Abrir lista de exercícios'}><Menu className="size-4" /></Button>
        <a href="#curso" className="flex items-center gap-2.5" aria-label="GoLearn início">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm"><Code2 className="size-5" /></span>
          <span className="text-[17px] font-bold tracking-tight">go<span className="font-normal text-muted-foreground">learn</span></span>
        </a>
        <nav className="hidden items-center gap-1 md:flex">
          <Button variant="secondary" size="sm" className="h-9 rounded-full px-4">Aprender</Button>
          <Button variant="ghost" size="sm" className="h-9 rounded-full px-4 text-muted-foreground" onClick={() => setSidebarOpen(true)}>Trilhas</Button>
          <Button variant="ghost" size="sm" className="h-9 rounded-full px-4 text-muted-foreground" onClick={() => document.getElementById('projetos-finais')?.scrollIntoView({ behavior: 'smooth' })}>Projetos finais</Button>
        </nav>
      </div>
      <div className="flex items-center gap-2">
        {user ? <><Avatar className="size-8"><AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">{user.slice(0, 1).toUpperCase()}</AvatarFallback></Avatar><span className="hidden max-w-32 truncate text-xs font-medium sm:inline">{user}</span><Button variant="ghost" size="icon" className="size-8" onClick={logout} aria-label="Sair"><LogOut className="size-4" /></Button></> : <><Button variant="ghost" size="sm" className="hidden sm:inline-flex" onClick={() => { setAuthMode('login'); setAuthError(''); setAuthOpen(true) }}>Entrar</Button><Button size="sm" className="rounded-full px-4" onClick={() => { setAuthMode('register'); setAuthError(''); setAuthOpen(true) }}>Criar conta grátis <ArrowRight className="ml-1 size-3.5" /></Button></>}
      </div>
    </header>

    {sidebarOpen && <button className="fixed inset-x-0 bottom-0 top-16 z-30 cursor-default bg-slate-950/15 backdrop-blur-[1px]" aria-label="Fechar lista de exercícios" onClick={() => setSidebarOpen(false)} />}
    <aside className={`fixed bottom-0 left-0 top-16 z-40 flex w-[290px] max-w-[88vw] flex-col border-r bg-white shadow-2xl shadow-slate-950/10 transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`} aria-label="Lista de exercícios">
        <div className="border-b px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-sky-50 text-sky-700"><span className="font-mono text-xs font-bold">Go</span></div>
            <div className="min-w-0"><p className="text-[9px] font-semibold uppercase tracking-[.15em] text-muted-foreground">Trilha de programação</p><p className="mt-1 truncate text-sm font-semibold">Curso de Go</p></div>
          </div>
          <Card className="mt-5 gap-3 border-0 bg-muted/70 py-4 shadow-none">
            <CardContent className="px-4">
              <div className="mb-2 flex items-center justify-between"><span className="text-xs font-medium">Seu progresso</span><span className="text-xs font-semibold text-primary">{percent}%</span></div>
              <Progress value={percent} className="h-1.5 bg-white" />
              <p className="mt-2 text-[10px] text-muted-foreground">{doneInPath} de {visibleLessons.length} exercícios desta trilha concluídos</p>
            </CardContent>
          </Card>
        </div>
        <ScrollArea className="min-h-0 flex-1 px-3 py-5">
          <div className="mb-5 rounded-xl border bg-slate-50/80 p-3">
            <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[.1em] text-muted-foreground">Escolha seu caminho</p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant={learningPath === 'beginner' ? 'default' : 'outline'} size="sm" className="h-auto min-h-11 whitespace-normal px-2 py-2 text-[10px] leading-tight" onClick={() => switchPath('beginner')}><span>Do zero<span className="mt-0.5 block text-[8px] font-normal opacity-80">{beginnerPathLessons.length} exercícios · ~{courseDuration(beginnerPathLessons)}</span></span></Button>
              <Button variant={learningPath === 'experienced' ? 'default' : 'outline'} size="sm" className="h-auto min-h-11 whitespace-normal px-2 py-2 text-[10px] leading-tight" onClick={() => switchPath('experienced')}><span>Já programo<span className="mt-0.5 block text-[8px] font-normal opacity-80">{experiencedPathLessons.length} exercícios · ~{courseDuration(experiencedPathLessons)}</span></span></Button>
            </div>
            <p className="mt-2 px-1 text-[9px] leading-relaxed text-muted-foreground">{learningPath === 'beginner' ? 'Fundamentos até bibliotecas e especializações.' : 'Onboarding acelerado focado em contribuir num projeto Go.'}</p>
          </div>
          <div className="mb-2 px-2"><p className="text-[10px] font-semibold uppercase tracking-[.12em] text-muted-foreground">Exercícios</p><p className="mt-1 text-[10px] text-muted-foreground">{visibleLessons.length} práticas nesta trilha · {doneInPath} concluídas</p></div>
          {lessonList()}
          <Card className="mt-8 gap-2 border-dashed bg-muted/40 py-3 shadow-none">
            <CardContent className="px-3"><div className="mb-1.5 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-widest text-muted-foreground"><Sparkles className="size-3" /> Patrocinado</div><p className="text-[11px] leading-relaxed text-muted-foreground">Espaço reservado para parceiros que apoiam o aprendizado.</p></CardContent>
          </Card>
        </ScrollArea>
        <div className="border-t px-5 py-3 text-[10px] text-muted-foreground">GoLearn <span className="mx-1">·</span> Aprenda fazendo</div>
    </aside>
    <div className="mx-auto grid max-w-[1600px] grid-cols-1">

      <main id="curso" className="mx-auto w-full max-w-[1400px] px-4 pb-12 pt-6 sm:px-7 lg:px-10 lg:pt-8">
        <div className="mb-6 flex items-center gap-2 text-[11px] text-muted-foreground"><span>Trilhas</span><ChevronRight className="size-3" /><span>{lesson.track === 'sprint' ? 'Go prático para quem já programa' : lesson.track === 'advanced' ? 'Bibliotecas e especializações' : 'Go para iniciantes'}</span><ChevronRight className="size-3" /><span className="text-foreground">{activeModule.title}</span></div>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div><div className="mb-2 flex items-center gap-2"><Badge variant={lesson.track === 'sprint' ? 'default' : 'secondary'} className="rounded-full px-2.5 text-[9px] font-semibold uppercase tracking-wider">{lesson.track === 'sprint' ? 'Go intensivo · perfil experiente' : lesson.track === 'advanced' ? 'Bibliotecas e especializações' : activeModule.title}</Badge><span className="text-[10px] text-muted-foreground">{lesson.track === 'sprint' ? `Exercício ${pathLessonIndex + 1} de ${visibleLessons.length} · módulo ${visibleModules.findIndex(module => module.title === activeModule.title) + 1} de ${visibleModules.length}` : `Exercício ${String(moduleLessonIndex + 1).padStart(2, '0')} de ${String(activeModule.lessons.length).padStart(2, '0')}`}</span></div><h1 className="text-3xl font-semibold tracking-tight sm:text-[34px]">{lesson.title}</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{lesson.description}</p></div>
          <div className="flex items-center gap-2 pb-0.5"><Badge variant="outline" className="rounded-full bg-white px-3 py-1 font-medium"><Clock3 className="mr-1.5 size-3.5" />{lesson.duration}</Badge><Badge variant="outline" className="rounded-full bg-white px-3 py-1 font-medium">{lesson.track === 'sprint' ? 'Experiente em programação' : lesson.track === 'advanced' ? 'Avançado' : 'Fundamentos'}</Badge></div>
        </div>

        {lesson.track === 'sprint' && <Card className="mb-5 border-sky-200/80 bg-gradient-to-br from-sky-50/80 via-white to-white py-0 shadow-sm shadow-sky-950/[.03]">
          <CardHeader className="px-5 pb-3 pt-5 sm:px-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3"><div className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-800"><Terminal className="size-4" /></div><div><CardTitle className="text-sm">{seniorGuide.title}</CardTitle><CardDescription className="mt-1 max-w-3xl text-[12px] leading-relaxed">{seniorGuide.description}</CardDescription></div></div>
              <Badge variant="outline" className="rounded-full bg-white text-[10px]">Guia de consulta</Badge>
            </div>
          </CardHeader>
          <CardContent className="px-5 pb-5 sm:px-6">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {seniorGuide.stages.map(stage => <div key={stage.time} className="rounded-xl border bg-white p-3.5"><div className="mb-1.5 flex items-center gap-2"><Badge variant="secondary" className="rounded-full px-2 text-[9px]">{stage.time}</Badge></div><p className="text-xs font-semibold">{stage.title}</p><p className="mt-1.5 text-[10px] leading-relaxed text-muted-foreground">{stage.detail}</p><div className="mt-2.5 space-y-1">{stage.commands.map(command => <code key={command} className="block overflow-x-auto rounded bg-slate-950 px-2 py-1 font-mono text-[9px] text-sky-100">{command}</code>)}</div></div>)}
            </div>
            <details className="group mt-4 rounded-xl border bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-xs font-semibold marker:hidden">Diferenças de Go, comandos e checklist para o projeto <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" /></summary>
              <div className="grid gap-4 border-t p-4 lg:grid-cols-2">
                <section><h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">O que muda em Go</h3><div className="space-y-2">{seniorGuide.differences.map(item => <div key={item.title} className="rounded-lg bg-muted/40 p-3"><p className="text-[11px] font-semibold">{item.title}</p><p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">{item.detail}</p></div>)}</div></section>
                <section><h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Comandos principais</h3><div className="space-y-1.5">{seniorGuide.commands.map(item => <div key={item.command} className="rounded-lg border p-2.5"><code className="block overflow-x-auto font-mono text-[9px] text-primary">{item.command}</code><p className="mt-1 text-[10px] text-muted-foreground">{item.purpose}</p></div>)}</div><h3 className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Antes de abrir a mudança</h3><ul className="space-y-1.5">{seniorGuide.checklist.map(item => <li key={item} className="flex gap-2 text-[10px] leading-relaxed text-muted-foreground"><CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />{item}</li>)}</ul><h3 className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Continue aprendendo no projeto</h3><ul className="list-disc space-y-1.5 pl-4">{seniorGuide.nextTopics.map(item => <li key={item} className="text-[10px] leading-relaxed text-muted-foreground">{item}</li>)}</ul></section>
              </div>
            </details>
          </CardContent>
        </Card>}

        <Card className="mb-5 overflow-hidden border-sky-100 bg-gradient-to-r from-sky-50/80 to-white py-0 shadow-none">
          <CardContent className="flex flex-wrap items-center gap-3 px-4 py-3.5 sm:px-5">
            <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-sky-700 shadow-sm"><GraduationCap className="size-4" /></div>
            <div className="min-w-0 flex-1"><div className="mb-0.5 flex items-center gap-2"><span className="text-[9px] font-semibold uppercase tracking-widest text-sky-700">Conteúdo patrocinado</span><span className="text-[9px] text-muted-foreground">·</span><span className="text-[9px] text-muted-foreground">Anúncio</span></div><p className="text-xs font-medium text-foreground">Ferramentas e recursos para acompanhar sua jornada em programação.</p></div>
            <Button variant="outline" size="sm" className="h-8 rounded-full bg-white text-[10px]">Saiba mais <ArrowUpRight className="ml-1 size-3" /></Button>
          </CardContent>
        </Card>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(250px,.78fr)_minmax(0,1.55fr)]">
        <div className="space-y-4">
        <Card className="gap-0 py-0 shadow-sm shadow-black/[.025]">
          <CardHeader className="flex flex-row items-start gap-3 px-5 pb-2 pt-5 sm:px-6">
            <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/8 text-primary"><BookOpen className="size-[18px]" /></div>
            <div><CardTitle className="text-sm">Entendendo o conceito</CardTitle><CardDescription className="mt-1.5 max-w-3xl text-[13px] leading-relaxed text-muted-foreground">{lesson.explanation}</CardDescription></div>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5 sm:px-6">
            {lesson.localGuide && <details className="group rounded-lg border bg-white" open><summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-3 text-[11px] font-semibold marker:hidden">Exemplo local · {lesson.localGuide.packageName}<ChevronDown className="size-3.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" /></summary><div className="space-y-3 border-t p-3.5"><div><p className="mb-1.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">Instalação ou geração</p><code className="block overflow-x-auto rounded-md bg-slate-950 px-3 py-2 font-mono text-[10px] text-sky-200">{lesson.localGuide.install}</code></div><div><p className="mb-1.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">Ponto de partida</p><pre className="max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-md bg-slate-950 p-3 font-mono text-[10px] leading-relaxed text-slate-100">{lesson.localGuide.snippet}</pre></div><ul className="list-disc space-y-1 pl-4">{lesson.localGuide.notes.map(note => <li key={note} className="text-[10px] leading-relaxed text-muted-foreground">{note}</li>)}</ul></div></details>}
            <div className="mt-3 flex gap-2.5 rounded-lg border border-sky-100 bg-sky-50/70 px-3.5 py-3 text-[11px] leading-relaxed text-sky-950/80"><Sparkles className="mt-0.5 size-3.5 shrink-0 text-sky-600" /><span><b className="font-semibold">Ideia-chave:</b> leia a explicação e use o conceito no exercício ao lado.</span></div>
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 shadow-sm shadow-black/[.025]">
          <CardHeader className="px-5 pb-3 pt-5">
            <div className="mb-2 flex items-center gap-2"><Badge variant="secondary" className="rounded-full text-[9px] uppercase tracking-wider text-primary">Desafio prático</Badge><span className="text-[10px] text-muted-foreground">{done.includes(lesson.id) ? 'Concluído' : 'Faça no editor'}</span></div>
            <CardTitle className="text-sm">O que você vai construir</CardTitle>
            <CardDescription className="mt-1.5 text-[12px] leading-relaxed text-foreground/80">{lesson.prompt}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5">
            <div className="rounded-lg border bg-muted/40 p-3"><p className="mb-1.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">Saída esperada</p><code className="break-all font-mono text-[11px] text-foreground">{lesson.expectedOutput}</code></div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" className="h-8 rounded-full text-[10px]" onClick={() => setHintOpen(open => !open)}><Sparkles className="mr-1.5 size-3.5" />{hintOpen ? 'Ocultar dica' : 'Ver uma dica'}</Button>
              <Button size="sm" variant="ghost" className="h-8 rounded-full text-[10px]" onClick={() => { setCode(lesson.solution); setSolutionOpen(open => !open) }}><BookOpen className="mr-1.5 size-3.5" />{solutionOpen ? 'Solução carregada' : 'Ver solução'}</Button>
            </div>
            {hintOpen && <div className="rounded-lg border border-sky-100 bg-sky-50/70 p-3 text-[11px] leading-relaxed text-sky-950"><b>Dica:</b> {lesson.hint}</div>}
            {solutionOpen && <div className="rounded-lg border bg-slate-950 p-3"><p className="mb-2 text-[9px] font-semibold uppercase tracking-wider text-slate-400">Solução de referência</p><pre className="max-h-52 overflow-auto whitespace-pre-wrap break-words font-mono text-[9px] leading-relaxed text-slate-100">{lesson.solution}</pre></div>}
            {runState === 'incomplete' && <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">O código executou. Compare a saída com o resultado esperado e ajuste sua solução.</div>}
            {runState === 'success' && <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-[11px] font-medium text-emerald-800"><CheckCircle2 className="size-4" /> Exercício concluído. Bom trabalho!</div>}
          </CardContent>
        </Card>
        </div>

        <div className="min-w-0">
        <Card className="overflow-hidden border-[#30394b] bg-[#121827] py-0 text-[#e7edf7] shadow-xl shadow-slate-950/20">
          <div className="flex h-12 items-center justify-between border-b border-white/10 bg-[#1a2333] px-4 sm:px-5">
            <div className="flex items-center gap-2.5"><span className="grid size-6 place-items-center rounded-md bg-sky-500/15 font-mono text-[10px] font-bold text-sky-300">Go</span><span className="font-mono text-[11px] text-slate-200">main.go</span><span className="size-1.5 rounded-full bg-amber-400" title="Código editável" /></div>
            <div className="flex items-center gap-3"><span className="hidden text-[10px] text-slate-400 sm:inline">Go 1.27 <span className="mx-1.5 text-slate-600">·</span> main package</span><Button variant="ghost" size="sm" className="h-7 gap-1.5 px-2 text-[10px] text-slate-300 hover:bg-white/10 hover:text-white" onClick={copyCode}><Copy className="size-3" />{copied ? 'Copiado' : 'Copiar'}</Button></div>
          </div>
          <div className="flex min-h-[250px] max-h-[420px] overflow-auto py-4 font-mono text-[12px] leading-[1.85] sm:text-[13px]">
            <div className="select-none pr-4 pl-4 text-right text-[11px] leading-[1.85] text-slate-600 sm:pl-5">{code.split('\n').map((_, line) => <div key={line}>{line + 1}</div>)}</div>
            <textarea ref={editorRef} aria-label="Editor de código Go" spellCheck={false} value={code} onKeyDown={editCode} onChange={event => setCode(event.target.value)} className="min-w-0 flex-1 resize-none border-0 bg-transparent pr-5 text-[12px] leading-[1.85] text-[#dce5f2] outline-none placeholder:text-slate-600 focus:ring-0 sm:text-[13px]" style={{ minHeight: Math.max(250, code.split('\n').length * 24) }} />
          </div>
          <div className="flex items-center justify-between border-t border-white/10 bg-[#1a2333] px-4 py-2 text-[9px] text-slate-400 sm:px-5"><span>Go <span className="mx-1.5 text-slate-600">·</span> UTF-8</span><span><kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono">Ctrl</kbd> + <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono">Enter</kbd> para executar</span></div>
          <div className="flex flex-wrap items-center gap-3 border-t border-white/10 px-4 py-3 sm:px-5">
            <Button className="h-9 rounded-lg bg-blue-500 px-4 font-semibold text-white hover:bg-blue-400" onClick={runCode} disabled={runState === 'running'}><Play className="mr-1.5 size-3.5 fill-current" />{runState === 'running' ? 'Executando…' : 'Executar código'}</Button>
            <Button variant="ghost" className="h-9 px-3 text-[11px] text-slate-400 hover:bg-white/10 hover:text-white" onClick={() => { setCode(lesson.code); setOutput(''); setRunState('idle') }}><RotateCcw className="mr-1.5 size-3.5" />Restaurar exemplo</Button>
            <span className="ml-auto flex items-center gap-1.5 text-[10px] text-slate-500"><span className={`size-1.5 rounded-full ${runState === 'running' ? 'animate-pulse bg-amber-400' : runState === 'success' ? 'bg-emerald-400' : runState === 'incomplete' ? 'bg-amber-400' : runState === 'error' ? 'bg-rose-400' : 'bg-slate-500'}`} />{runState === 'running' ? 'Compilando na sandbox Go' : runState === 'success' ? 'Exercício concluído' : runState === 'incomplete' ? 'Saída diferente do esperado' : runState === 'error' ? 'Verifique a saída' : 'Pronto para executar'}</span>
          </div>
          <div className="border-t border-white/10 bg-[#0e1420]">
            <Tabs defaultValue="output">
              <div className="flex h-10 items-center justify-between border-b border-white/10 px-4 sm:px-5"><TabsList className="h-8 bg-transparent p-0"><TabsTrigger value="output" className="h-8 gap-1.5 rounded-none border-b-2 border-transparent px-2 text-[10px] text-slate-400 data-[state=active]:border-blue-400 data-[state=active]:bg-transparent data-[state=active]:text-white"><Terminal className="size-3.5" />Saída</TabsTrigger><TabsTrigger value="problems" className="h-8 gap-1.5 rounded-none border-b-2 border-transparent px-2 text-[10px] text-slate-400 data-[state=active]:border-blue-400 data-[state=active]:bg-transparent data-[state=active]:text-white"><AlertCircle className="size-3.5" />Problemas{runState === 'error' && <span className="ml-1 grid size-4 place-items-center rounded-full bg-rose-500/20 text-[9px] text-rose-300">1</span>}</TabsTrigger></TabsList><span className="font-mono text-[9px] text-slate-600">TERMINAL</span></div>
              <TabsContent value="output" className="m-0 min-h-[86px] px-5 py-4"><div className="mb-2 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-wider text-slate-500"><span className={`size-1.5 rounded-full ${runState === 'error' ? 'bg-rose-400' : runState === 'incomplete' ? 'bg-amber-400' : runState === 'success' ? 'bg-emerald-400' : 'bg-slate-500'}`} />{runState === 'idle' ? 'Aguardando execução' : runState === 'running' ? 'Executando' : runState === 'error' ? 'Erro de compilação ou execução' : runState === 'incomplete' ? 'Programa executado · exercício pendente' : 'Saída padrão'}</div><pre className={`whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed ${runState === 'error' ? 'text-rose-300' : runState === 'incomplete' ? 'text-amber-200' : 'text-blue-100'}`}>{runState === 'idle' ? 'A saída do seu programa aparecerá aqui.' : runState === 'running' ? 'Enviando código para compilação…' : output || 'Programa executado sem saída.'}</pre></TabsContent>
              <TabsContent value="problems" className="m-0 min-h-[86px] px-5 py-4"><pre className={`whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed ${runState === 'error' ? 'text-rose-300' : 'text-slate-500'}`}>{runState === 'error' ? output : 'Nenhum problema encontrado.'}</pre></TabsContent>
            </Tabs>
          </div>
        </Card>
        </div>
        </div>

        <Card className="mt-5 flex-row items-center justify-between gap-4 px-5 py-4 shadow-none sm:px-6">
          <div><p className="text-[9px] font-semibold uppercase tracking-[.13em] text-muted-foreground">Próxima aula</p><p className="mt-1 text-sm font-semibold">{nextLesson.title}</p><p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground"><Clock3 className="size-3" />{nextLesson.duration}</p></div>
          <Button variant="outline" className="rounded-full" onClick={() => chooseLesson(nextLesson)}>Próxima aula <ArrowRight className="ml-1.5 size-4" /></Button>
        </Card>
        <section id="projetos-finais" className="mt-10 scroll-mt-24">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><Badge variant="secondary" className="mb-2 rounded-full text-[9px] uppercase tracking-wider">Etapa final · projetos testados</Badge><h2 className="text-2xl font-semibold tracking-tight">Construa, teste e revise</h2><p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">Baixe cada starter, implemente os requisitos e rode a suíte com go test. Os testes vêm junto para mostrar o comportamento esperado e apontar o que falta.</p></div><span className="text-xs text-muted-foreground">{goCourse.projects.length} projetos práticos</span></div>
          <div className="grid gap-4 lg:grid-cols-2">
            {goCourse.projects.map(project => <Card key={project.id} className="gap-0 overflow-hidden py-0 shadow-sm shadow-black/[.025]"><CardHeader className="border-b bg-muted/20 px-5 py-4"><div className="flex items-start justify-between gap-3"><div><CardTitle className="text-sm">{project.title}</CardTitle><CardDescription className="mt-1.5 text-[11px] leading-relaxed">{project.objective}</CardDescription><p className="mt-2 text-[10px] font-medium text-primary">Etapa recomendada: após {project.recommendedAfter.join(' · ')}</p></div><Badge variant="outline" className="shrink-0 rounded-full bg-white text-[9px]"><Clock3 className="mr-1 size-3" />{project.duration}</Badge></div></CardHeader><CardContent className="space-y-4 px-5 py-4"><div><p className="mb-2 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">Conceitos praticados</p><div className="flex flex-wrap gap-1.5">{project.skills.map(skill => <Badge key={skill} variant="secondary" className="rounded-full px-2 py-0.5 text-[9px] font-medium">{skill}</Badge>)}</div></div><div><p className="mb-2 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">O que a suíte verifica</p><ul className="space-y-1.5">{project.checks.map(check => <li key={check} className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground"><CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />{check}</li>)}</ul></div><div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3"><code className="rounded bg-slate-950 px-2.5 py-1.5 font-mono text-[10px] text-emerald-200">go test ./...</code><Button asChild size="sm" className="h-8 rounded-full"><a href={project.download} download>Baixar projeto <ArrowUpRight className="ml-1.5 size-3.5" /></a></Button></div></CardContent></Card>)}
          </div>
          <Card className="mt-5 gap-0 overflow-hidden border-violet-200/80 bg-gradient-to-br from-violet-50/60 via-white to-white py-0 shadow-sm shadow-violet-950/[.03]">
            <CardHeader className="border-b border-violet-100 px-5 py-5 sm:px-6"><div className="flex items-start gap-3"><div className="grid size-9 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-800"><CheckCircle2 className="size-4" /></div><div><Badge variant="secondary" className="mb-2 rounded-full text-[9px] uppercase tracking-wider text-violet-800">Checkpoint de encerramento</Badge><CardTitle className="text-base">{seniorReadiness.title}</CardTitle><CardDescription className="mt-1.5 max-w-3xl text-[11px] leading-relaxed">{seniorReadiness.description}</CardDescription></div></div></CardHeader>
            <CardContent className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">{seniorReadiness.criteria.map((criterion, index) => <div key={criterion.title} className="rounded-xl border bg-white p-4"><div className="mb-2 flex items-center gap-2"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-violet-50 text-[10px] font-semibold text-violet-700">{index + 1}</span><h3 className="text-xs font-semibold">{criterion.title}</h3></div><p className="text-[11px] leading-relaxed text-muted-foreground">{criterion.expectation}</p><p className="mt-3 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">Evidência no curso</p><p className="mt-1 text-[10px] leading-relaxed">{criterion.evidence}</p><p className="mt-2 rounded-md bg-muted/40 px-2.5 py-2 text-[10px] leading-relaxed"><b>Prática:</b> {criterion.project}</p></div>)}</CardContent>
          </Card>
        </section>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground"><span>Feito para aprender construindo <span className="text-rose-400">♥</span></span><span>GoLearn <span className="mx-1">·</span> Conteúdo gratuito</span></div>
      </main>
    </div>

    <Dialog open={authOpen} onOpenChange={setAuthOpen}>
      <DialogContent className="gap-0 p-0 sm:max-w-[420px]">
        <div className="p-6 sm:p-8"><DialogHeader className="mb-6 text-left"><div className="mb-4 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><GraduationCap className="size-5" /></div><Badge variant="secondary" className="w-fit rounded-full text-[9px] font-semibold uppercase tracking-wider text-primary">{authMode === 'register' ? 'Comece agora' : 'Bem-vindo de volta'}</Badge><DialogTitle className="mt-3 text-2xl tracking-tight">{authMode === 'register' ? 'Seu próximo passo começa aqui.' : 'Continue sua jornada.'}</DialogTitle><DialogDescription>{authMode === 'register' ? 'Crie sua conta grátis e acompanhe sua evolução no Go.' : 'Entre para continuar de onde você parou.'}</DialogDescription></DialogHeader>
          <form onSubmit={submitAuth} className="space-y-3.5"><div className="space-y-1.5"><label htmlFor="email" className="text-xs font-medium">E-mail</label><Input id="email" type="email" placeholder="voce@email.com" value={email} onChange={event => setEmail(event.target.value)} required /></div><div className="space-y-1.5"><label htmlFor="password" className="text-xs font-medium">Senha</label><Input id="password" type="password" placeholder="Pelo menos 10 caracteres" value={password} onChange={event => setPassword(event.target.value)} minLength={10} maxLength={72} required /></div>{authError && <p className="text-xs text-destructive">{authError}</p>}<Button type="submit" className="mt-2 w-full rounded-lg">{authMode === 'register' ? 'Criar conta grátis' : 'Entrar'} <ArrowRight className="ml-1.5 size-4" /></Button></form>
          <Separator className="my-5" /><p className="text-center text-xs text-muted-foreground">{authMode === 'register' ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'} <button className="font-semibold text-primary hover:underline" onClick={() => { setAuthMode(authMode === 'register' ? 'login' : 'register'); setAuthError('') }}>{authMode === 'register' ? 'Entrar' : 'Criar conta grátis'}</button></p>
        </div>
      </DialogContent>
    </Dialog>
  </div>
}

export default App


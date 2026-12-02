export type Track = 'foundation' | 'advanced' | 'sprint'
export type Lesson = {
  id: string
  title: string
  duration: string
  description: string
  explanation: string
  prompt: string
  hint: string
  expectedOutput: string
  code: string
  solution: string
  track: Track
  localGuide?: LocalLibraryGuide
}
export type CurriculumStage = 'Iniciante' | 'Fundamentos' | 'Construção' | 'Aplicações' | 'Especialização' | 'Produção' | 'Onboarding rápido'
export type CourseResource = { title: string; url: string }
export type LocalLibraryGuide = { packageName: string; install: string; snippet: string; notes: string[] }
export type Module = { title: string; summary: string; track: Track; lessons: Lesson[] }
export type CurriculumModule = Module & { stage: CurriculumStage; prerequisites: string[]; outcomes: string[]; resources: CourseResource[] }
export type CourseProject = {
  id: string
  title: string
  duration: string
  objective: string
  recommendedAfter: string[]
  skills: string[]
  checks: string[]
  download: string
}
export type Course = { id: string; title: string; level: string; modules: CurriculumModule[]; projects: CourseProject[] }

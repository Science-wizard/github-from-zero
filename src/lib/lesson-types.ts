import type { Task } from './checks'
import type { RepoState } from './git'

export type VisualName =
  | 'version-control'
  | 'git-vs-github'
  | 'three-trees'
  | 'commit-anatomy'
  | 'branch-model'
  | 'merge-ff'
  | 'merge-commit'
  | 'remote-model'
  | 'pr-flow'
  | 'rebase'
  | 'conflict'
  | 'stash'
  | 'workflow'

export type CompareSide = {
  title: string
  subtitle?: string
  items: string[]
  tone?: 'mint' | 'violet' | 'cyan' | 'amber'
}

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h'; text: string }
  | { type: 'lead'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'callout'; tone: 'why' | 'tip' | 'warn' | 'info' | 'engineer'; title: string; text: string }
  | { type: 'code'; code: string; caption?: string }
  | { type: 'compare'; left: CompareSide; right: CompareSide }
  | { type: 'keyterms'; items: { term: string; def: string }[] }
  | { type: 'visual'; name: VisualName; caption?: string }
  | { type: 'quiz'; question: string; options: string[]; answer: number; explain: string; flagKey: string }
  | { type: 'cta'; to: string; label: string; title: string; text: string }
  | { type: 'commandList'; items: { cmd: string; what: string }[] }

export type Lab = {
  scenario: () => RepoState
  intro?: string
  hints: string[]
  tasks: Task[]
  solution: string[]
}

export type Lesson = {
  id: string
  moduleId: number
  title: string
  tagline: string
  minutes: number
  xp: number
  blocks: Block[]
  lab: Lab
}

export type ModuleIcon = 'sprout' | 'terminal' | 'branch' | 'users' | 'sparkles' | 'rocket'

export type Module = {
  id: number
  code: string
  title: string
  subtitle: string
  description: string
  accent: 'mint' | 'violet' | 'cyan' | 'amber' | 'rose' | 'blue'
  icon: ModuleIcon
  lessons: Lesson[]
}

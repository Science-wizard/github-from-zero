import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

/* ------------------------------------------------------------------ *
 *  Progress lives in localStorage: XP, completed lessons, quiz flags
 *  and a gentle day streak. Everything is local — no account needed.
 * ------------------------------------------------------------------ */

const KEY = 'github-from-zero:progress:v1'

export type ProgressState = {
  xp: number
  completed: Record<string, number>
  flags: Record<string, boolean>
  days: string[]
  lastVisit: string | null
}

const empty: ProgressState = {
  xp: 0,
  completed: {},
  flags: {},
  days: [],
  lastVisit: null,
}

function todayKey(date = new Date()) {
  const y = date.getFullYear()
  const m = `${date.getMonth() + 1}`.padStart(2, '0')
  const d = `${date.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${d}`
}

function dayBefore(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() - 1)
  return todayKey(date)
}

function dayAfter(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + 1)
  return todayKey(date)
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...empty, days: [todayKey()], lastVisit: new Date().toISOString() }
    const parsed = JSON.parse(raw) as Partial<ProgressState>
    return {
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      completed: parsed.completed && typeof parsed.completed === 'object' ? parsed.completed : {},
      flags: parsed.flags && typeof parsed.flags === 'object' ? parsed.flags : {},
      days: Array.isArray(parsed.days) ? parsed.days.filter((d) => typeof d === 'string') : [],
      lastVisit: typeof parsed.lastVisit === 'string' ? parsed.lastVisit : null,
    }
  } catch {
    return { ...empty }
  }
}

export function saveProgress(state: ProgressState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* Private mode, full storage — the app still works for this session. */
  }
}

export type Level = {
  index: number
  name: string
  blurb: string
  min: number
  next: number | null
  progress: number
}

export const LEVELS = [
  { name: 'Curious', blurb: 'Every journey starts with a single checkout.', min: 0 },
  { name: 'Initiate', blurb: 'You know what a repository is. That is already more than most.', min: 120 },
  { name: 'Committer', blurb: 'Snapshots, messages, clean history. The daily loop is yours.', min: 320 },
  { name: 'Brancher', blurb: 'You move between timelines without fear.', min: 620 },
  { name: 'Collaborator', blurb: 'Branches, pull requests, reviews — you ship with a team.', min: 950 },
  { name: 'Rebase Wizard', blurb: 'Conflict markers hold no power over you now.', min: 1250 },
  { name: 'Ship It', blurb: 'You can take a project from zero to merged.', min: 1450 },
]

export function getLevel(xp: number): Level {
  let index = 0
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].min) index = i
  const current = LEVELS[index]
  const next = LEVELS[index + 1]
  const span = next ? next.min - current.min : 1
  const progress = next ? Math.min(1, Math.max(0, (xp - current.min) / span)) : 1
  return {
    index,
    name: current.name,
    blurb: current.blurb,
    min: current.min,
    next: next ? next.min : null,
    progress,
  }
}

export function streakFrom(days: string[]): number {
  const set = new Set(days)
  let cursor = todayKey()
  if (!set.has(cursor)) cursor = dayBefore(cursor)
  let streak = 0
  while (set.has(cursor)) {
    streak++
    cursor = dayBefore(cursor)
  }
  return streak
}

export function longestStreakFrom(days: string[]): number {
  const set = new Set(days)
  let best = 0
  for (const day of set) {
    if (set.has(dayBefore(day))) continue
    let length = 0
    let cursor = day
    while (set.has(cursor)) {
      length++
      cursor = dayAfter(cursor)
    }
    best = Math.max(best, length)
  }
  return best
}

type ProgressContextValue = {
  progress: ProgressState
  level: Level
  bestStreak: number
  streak: number
  completeLesson: (id: string, xp: number) => boolean
  setFlag: (key: string, value?: boolean) => void
  reset: () => void
}

const ProgressContext = createContext<ProgressContextValue | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => {
    const loaded = loadProgress()
    const day = todayKey()
    return loaded.days.includes(day)
      ? loaded
      : { ...loaded, days: [...loaded.days.slice(-120), day], lastVisit: new Date().toISOString() }
  })

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  const value = useMemo<ProgressContextValue>(() => {
    const level = getLevel(progress.xp)
    const streak = streakFrom(progress.days)
    return {
      progress,
      level,
      streak,
      bestStreak: longestStreakFrom(progress.days),
      completeLesson(id, xp) {
        let newly = false
        setProgress((prev) => {
          if (prev.completed[id]) return prev
          newly = true
          return { ...prev, xp: prev.xp + xp, completed: { ...prev.completed, [id]: Date.now() } }
        })
        return newly
      },
      setFlag(key, flagValue = true) {
        setProgress((prev) =>
          prev.flags[key] === flagValue ? prev : { ...prev, flags: { ...prev.flags, [key]: flagValue } },
        )
      },
      reset() {
        const fresh: ProgressState = { ...empty, days: [todayKey()], lastVisit: new Date().toISOString() }
        setProgress(fresh)
      },
    }
  }, [progress])

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>')
  return ctx
}

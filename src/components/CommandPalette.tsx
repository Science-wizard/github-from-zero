import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, GitCompare, GitPullRequest, GraduationCap, Search, TerminalSquare, Award } from 'lucide-react'
import { allLessons, modules } from '../lib/curriculum'
import { useProgress } from '../lib/progress'
import { cx, Kbd } from './ui'

type Item = {
  to: string
  label: string
  hint?: string
  group: string
  icon: 'lesson' | 'page'
}

const PAGES: Item[] = [
  { to: '/learn', label: 'Learn path', hint: 'All six modules', group: 'Pages', icon: 'page' },
  { to: '/playground', label: 'Playground', hint: 'Freeform Git sandbox', group: 'Pages', icon: 'page' },
  { to: '/github', label: 'Pull request lab', hint: 'Open, review and merge a PR', group: 'Pages', icon: 'page' },
  { to: '/conflict', label: 'Conflict lab', hint: 'Resolve a real merge conflict', group: 'Pages', icon: 'page' },
  { to: '/cheatsheet', label: 'Cheat sheet', hint: 'Every command, one page', group: 'Pages', icon: 'page' },
  { to: '/progress', label: 'Your progress', hint: 'XP, levels and badges', group: 'Pages', icon: 'page' },
]

const pageIcon = (to: string) => {
  if (to === '/learn') return GraduationCap
  if (to === '/playground') return TerminalSquare
  if (to === '/github') return GitPullRequest
  if (to === '/conflict') return GitCompare
  if (to === '/cheatsheet') return BookOpen
  return Award
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { progress } = useProgress()

  const lessonItems = useMemo<Item[]>(
    () =>
      allLessons.map((lesson) => {
        const module = modules.find((m) => m.id === lesson.moduleId)
        return {
          to: `/learn/${lesson.id}`,
          label: lesson.title,
          hint: `${module?.code} · ${lesson.minutes} min${progress.completed[lesson.id] ? ' · completed' : ''}`,
          group: module?.title ?? 'Lessons',
          icon: 'lesson',
        }
      }),
    [progress.completed],
  )

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const pool = [...PAGES, ...lessonItems]
    if (!q) return [...PAGES.slice(0, 4), ...lessonItems.slice(0, 5)]
    return pool.filter((item) => `${item.label} ${item.hint ?? ''} ${item.group}`.toLowerCase().includes(q)).slice(0, 10)
  }, [query, lessonItems])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setIndex(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    setIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setIndex((value) => Math.min(results.length - 1, value + 1))
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setIndex((value) => Math.max(0, value - 1))
      }
      if (event.key === 'Enter') {
        event.preventDefault()
        const item = results[index]
        if (item) {
          navigate(item.to)
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, results, index, navigate, onClose])

  if (!open) return null

  return (
    <div className="palette-overlay" onClick={onClose}>
      <div className="palette" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Jump to">
        <div className="flex items-center gap-2 border-b border-white/[0.08] px-3 py-2.5">
          <Search size={15} className="text-[#7cf29b]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Jump to a lesson, lab or page…"
            className="min-w-0 flex-1 bg-transparent font-sans text-[13px] text-[#eef6ff] outline-none placeholder:text-[#586980]"
          />
          <Kbd>esc</Kbd>
        </div>
        <div className="scroll-thin max-h-[52vh] overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <div className="px-3 py-6 text-center text-[12px] text-[#64748b]">No matches. Try “branch”, “rebase” or “PR”.</div>
          ) : (
            results.map((item, i) => {
              const Icon = item.icon === 'lesson' ? GraduationCap : pageIcon(item.to)
              return (
                <button
                  key={item.to}
                  className={cx('palette-item', i === index && 'active')}
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => {
                    navigate(item.to)
                    onClose()
                  }}
                >
                  <Icon size={14} className={item.icon === 'page' ? 'text-[#67e8f9]' : 'text-[#7cf29b]'} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{item.label}</span>
                    {item.hint ? <span className="block truncate font-mono text-[9px] text-[#64748b]">{item.group} · {item.hint}</span> : null}
                  </span>
                  <ArrowRight size={12} className="text-[#45566d]" />
                </button>
              )
            })
          )}
        </div>
        <div className="flex items-center gap-3 border-t border-white/[0.08] px-3 py-2 font-mono text-[9px] text-[#586980]">
          <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate</span>
          <span className="flex items-center gap-1"><Kbd>↵</Kbd> open</span>
          <span className="ml-auto flex items-center gap-1"><Kbd>⌘</Kbd><Kbd>K</Kbd> toggle</span>
        </div>
      </div>
    </div>
  )
}

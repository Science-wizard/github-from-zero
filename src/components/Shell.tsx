import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  Award,
  BookOpen,
  Flame,
  GitCompare,
  GitPullRequest,
  GraduationCap,
  Menu,
  Search,
  TerminalSquare,
  X,
} from 'lucide-react'
import { modules, totalXp, getLesson } from '../lib/curriculum'
import { useProgress } from '../lib/progress'
import { CommandPalette } from './CommandPalette'
import { cx, ProgressBar } from './ui'

export function Logo({ small = false }: { small?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative grid h-8 w-8 place-items-center rounded-[10px] border border-[#7cf29b]/25 bg-gradient-to-br from-[#7cf29b]/20 to-[#a78bfa]/10">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M6 5v9a4 4 0 0 0 4 4h4" stroke="#7cf29b" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="6" cy="5" r="2.4" fill="#7cf29b" />
          <circle cx="14" cy="18" r="2.4" fill="#a78bfa" />
          <circle cx="19" cy="15" r="2.1" fill="#67e8f9" />
        </svg>
      </span>
      {!small ? (
        <span className="leading-none">
          <span className="block font-display text-[14px] font-semibold tracking-tight text-[#eef6ff]">GitHub From Zero</span>
          <span className="mt-0.5 block font-mono text-[8.5px] uppercase tracking-[0.16em] text-[#64748b]">learn by doing</span>
        </span>
      ) : null}
    </span>
  )
}

const NAV = [
  { to: '/learn', label: 'Learn', icon: GraduationCap },
  { to: '/playground', label: 'Playground', icon: TerminalSquare },
  { to: '/github', label: 'Pull request lab', icon: GitPullRequest },
  { to: '/conflict', label: 'Conflict lab', icon: GitCompare },
  { to: '/cheatsheet', label: 'Cheat sheet', icon: BookOpen },
  { to: '/progress', label: 'Progress', icon: Award },
]

function SidebarContent({ onNavigate, onOpenPalette }: { onNavigate?: () => void; onOpenPalette: () => void }) {
  const { progress, level, streak } = useProgress()
  const location = useLocation()
  const lessonId = location.pathname.startsWith('/learn/') ? location.pathname.split('/')[2] : null
  const currentLesson = lessonId ? getLesson(lessonId) : null
  const activeModule = currentLesson?.moduleId ?? null
  const completedCount = Object.keys(progress.completed).length

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between px-4 pb-3 pt-4">
        <Link to="/" onClick={onNavigate} aria-label="Home">
          <Logo />
        </Link>
      </div>

      <div className="px-3">
        <button
          onClick={() => {
            onOpenPalette()
            onNavigate?.()
          }}
          className="flex w-full items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-2.5 py-2 text-left text-[11.5px] text-[#7d8ea3] transition-colors hover:border-white/[0.14] hover:text-[#c3cede]"
        >
          <Search size={12} />
          <span>Jump to…</span>
          <span className="ml-auto flex items-center gap-0.5">
            <span className="kbd !h-5 !min-w-5">⌘</span>
            <span className="kbd !h-5 !min-w-5">K</span>
          </span>
        </button>
      </div>

      <nav className="mt-3 space-y-0.5 px-2">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) => cx('nav-link', isActive && 'active')}
          >
            <item.icon size={14} />
            {item.label}
            {item.to === '/learn' && completedCount > 0 ? <span className="nav-dot" /> : null}
          </NavLink>
        ))}
      </nav>

      <div className="mt-5 flex items-center gap-2 px-4">
        <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#4c5d72]">curriculum</span>
        <span className="h-px flex-1 bg-white/[0.06]" />
      </div>

      <div className="scroll-thin mt-2 min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 pb-2">
        {modules.map((module) => {
          const done = module.lessons.filter((lesson) => progress.completed[lesson.id]).length
          const first = module.lessons[0]
          return (
            <Link
              key={module.id}
              to={`/learn/${first.id}`}
              onClick={onNavigate}
              className={cx(
                'group flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors',
                activeModule === module.id ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]',
              )}
            >
              <span
                className={cx(
                  'grid h-6 w-6 shrink-0 place-items-center rounded-md border font-mono text-[8.5px]',
                  done === module.lessons.length
                    ? 'border-[#7cf29b]/30 bg-[#7cf29b]/10 text-[#7cf29b]'
                    : 'border-white/[0.08] bg-white/[0.03] text-[#7d8ea3]',
                )}
              >
                {done === module.lessons.length ? '✓' : module.code}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cx('block truncate text-[11.5px]', activeModule === module.id ? 'text-[#eef6ff]' : 'text-[#9fb0c4]')}>
                  {module.title}
                </span>
                <span className="block font-mono text-[8.5px] text-[#4c5d72]">
                  {done}/{module.lessons.length} lessons
                </span>
              </span>
            </Link>
          )
        })}
      </div>

      <div className="px-3 pb-4">
        <Link to="/progress" onClick={onNavigate} className="block rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 transition-colors hover:border-[#7cf29b]/25">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#7cf29b]/10 font-mono text-[10px] font-bold text-[#7cf29b]">
              {level.index + 1}
            </span>
            <div className="min-w-0">
              <div className="truncate text-[11.5px] font-medium text-[#eef6ff]">{level.name}</div>
              <div className="font-mono text-[8.5px] text-[#64748b]">
                {progress.xp} / {totalXp} XP
              </div>
            </div>
            {streak > 1 ? (
              <span className="ml-auto flex items-center gap-0.5 font-mono text-[9px] text-[#fbbf24]">
                <Flame size={10} /> {streak}
              </span>
            ) : null}
          </div>
          <ProgressBar value={progress.xp / totalXp} className="mt-2.5" />
        </Link>
      </div>
    </div>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const isLanding = location.pathname === '/'

  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.pathname])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((value) => !value)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (isLanding) {
    return (
      <>
        <div className="app-bg" aria-hidden />
        {children}
        <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      </>
    )
  }

  return (
    <>
      <div className="app-bg" aria-hidden />

      <aside className="sidebar fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <SidebarContent onOpenPalette={() => setPaletteOpen(true)} />
      </aside>

      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-2 border-b border-white/[0.07] bg-[#05070c]/90 px-3 backdrop-blur-xl lg:hidden">
        <button className="icon-btn" onClick={() => setMenuOpen(true)} aria-label="Open navigation">
          <Menu size={18} />
        </button>
        <Link to="/" aria-label="Home">
          <Logo small />
        </Link>
        <span className="font-display text-[13px] font-semibold text-[#eef6ff]">GitHub From Zero</span>
        <button className="icon-btn ml-auto" onClick={() => setPaletteOpen(true)} aria-label="Search">
          <Search size={17} />
        </button>
      </div>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <div className="sidebar absolute inset-y-0 left-0 w-[280px] shadow-2xl">
            <div className="absolute right-2 top-2">
              <button className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Close navigation">
                <X size={16} />
              </button>
            </div>
            <SidebarContent onNavigate={() => setMenuOpen(false)} onOpenPalette={() => setPaletteOpen(true)} />
          </div>
        </div>
      ) : null}

      <main className="shell-main">
        <div className="mx-auto max-w-[1500px] px-4 pb-16 pt-[4.5rem] sm:px-6 lg:px-10 lg:pb-24 lg:pt-8">{children}</div>
      </main>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CircleCheck,
  CircleDot,
  FileCode2,
  GitBranch,
  Layers,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Target,
  TerminalSquare,
  Trophy,
} from 'lucide-react'
import { evaluateTasks } from '../lib/checks'
import {
  currentBranch,
  getStatus,
  headCommitId,
  runCommand,
  type Line,
  type RepoState,
} from '../lib/git'
import type { Task } from '../lib/checks'
import { useProgress } from '../lib/progress'
import { Confetti, cx, Modal } from './ui'
import { Terminal } from './Terminal'
import { GitGraph } from './GitGraph'
import { FilePanel } from './FilePanel'

type Props = {
  scenario: () => RepoState
  title?: string
  intro?: string
  hints: string[]
  tasks: Task[]
  solution: string[]
  lessonId?: string
  xp?: number
  nextHref?: string
  nextLabel?: string
  onComplete?: () => void
  variant?: 'lesson' | 'sandbox'
}

const WELCOME: Line[] = [
  { text: 'Sandbox ready. Nothing here touches your real machine.', tone: 'muted' },
  { text: 'Type `help` for commands, or use the chips below.', tone: 'muted' },
]

function statusBadge(kind: string) {
  switch (kind) {
    case 'added':
      return 'A'
    case 'deleted':
      return 'D'
    default:
      return 'M'
  }
}

export function Lab({
  scenario,
  title = 'Your turn',
  intro,
  hints,
  tasks,
  solution,
  lessonId,
  xp = 0,
  nextHref,
  nextLabel,
  onComplete,
  variant = 'lesson',
}: Props) {
  const { progress, completeLesson } = useProgress()
  const [state, setState] = useState<RepoState>(() => scenario())
  const [lines, setLines] = useState<Line[]>(WELCOME)
  const [met, setMet] = useState<Set<string>>(new Set())
  const [tab, setTab] = useState<'graph' | 'files' | 'status'>('graph')
  const [hintFor, setHintFor] = useState<string | null>(null)
  const [solutionOpen, setSolutionOpen] = useState(false)
  const [confetti, setConfetti] = useState(false)
  const [doneBanner, setDoneBanner] = useState(false)
  const fired = useRef(false)

  const results = useMemo(() => evaluateTasks(state, tasks, progress.flags), [state, tasks, progress.flags])

  useEffect(() => {
    const reached = results.filter((result) => result.done).map((result) => result.label)
    if (!reached.length) return
    setMet((previous) => {
      const next = new Set(previous)
      for (const label of reached) next.add(label)
      return next.size === previous.size ? previous : next
    })
  }, [results])

  const allDone = tasks.length > 0 && tasks.every((task) => met.has(task.label))

  useEffect(() => {
    if (!allDone || fired.current) return
    fired.current = true
    setDoneBanner(true)
    setConfetti(true)
    if (lessonId) completeLesson(lessonId, xp)
    onComplete?.()
    const timer = window.setTimeout(() => setConfetti(false), 3600)
    return () => window.clearTimeout(timer)
  }, [allDone, lessonId, xp, completeLesson, onComplete])

  const prompt = `you@zero:~/ ${state.name}${state.head.type === 'branch' ? ` (${state.head.name})` : ' (detached)'} $`
  const status = getStatus(state)
  const doneCount = tasks.filter((task) => met.has(task.label)).length

  const suggestions = useMemo(() => {
    const simple = hints
      .map((hint) => hint.trim())
      .filter((hint) => /^(git|touch|ls|cat|pwd|help|clear)\b/.test(hint) && !hint.includes('&&') && !hint.includes('#'))
    return Array.from(new Set(simple)).slice(0, 6)
  }, [hints])

  function run(command: string) {
    const result = runCommand(state, command)
    setState(result.state)
    if (result.clear) {
      setLines([])
      return
    }
    setLines((prev) => [
      ...prev,
      { text: `$ ${command}`, tone: 'bold' },
      ...result.lines,
      { text: '', tone: 'muted' },
    ])
  }

  function reset() {
    setState(scenario())
    setLines(WELCOME)
    setMet(new Set())
    setHintFor(null)
    setSolutionOpen(false)
    setDoneBanner(false)
    setConfetti(false)
    setTab('graph')
    fired.current = false
  }

  return (
    <div className={cx('card overflow-hidden', variant === 'sandbox' && 'shadow-2xl')}>
      <Confetti active={confetti} />

      <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.06] px-3.5 py-2.5">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#7cf29b]/10 text-[#7cf29b]">
          {variant === 'sandbox' ? <TerminalSquare size={14} /> : <Target size={14} />}
        </span>
        <div className="min-w-0">
          <div className="font-display text-[13px] font-semibold text-[#eef6ff]">{title}</div>
          <div className="truncate font-mono text-[9px] text-[#64748b]">
            {state.initialized ? `${state.name} · ${currentBranch(state) ?? headCommitId(state)?.slice(0, 7)}` : 'not a repository yet'}
          </div>
        </div>
        {tasks.length ? (
          <span className={cx('chip ml-auto', allDone ? 'chip-mint' : '')}>
            <ListChecks size={10} /> {doneCount}/{tasks.length}
          </span>
        ) : null}
        {solution.length ? (
          <button className="btn btn-ghost btn-sm !px-2.5 !py-1" onClick={() => setSolutionOpen(true)}>
            Solution
          </button>
        ) : null}
        <button className="icon-btn" onClick={reset} title="Reset the lab" aria-label="Reset the lab">
          <RotateCcw size={13} />
        </button>
      </div>

      {doneBanner && tasks.length ? (
        <div className="relative overflow-hidden border-b border-[#7cf29b]/20 bg-gradient-to-r from-[#7cf29b]/[0.12] to-[#a78bfa]/[0.06] px-3.5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <Trophy size={16} className="text-[#7cf29b]" />
            <div className="min-w-0">
              <div className="font-display text-[13px] font-semibold text-[#d8ffe4]">
                {allDone ? 'Mission complete.' : 'Nice work.'}{' '}
                {lessonId && progress.completed[lessonId] ? <span className="text-[#7cf29b]">+{xp} XP</span> : null}
              </div>
              <div className="text-[10.5px] text-[#9fcdb0]">
                {allDone
                  ? 'Every task is done. The history in the graph is the proof.'
                  : 'Keep going — the checklist updates as you work.'}
              </div>
            </div>
            {allDone && nextHref ? (
              <Link to={nextHref} className="btn btn-primary btn-sm ml-auto">
                {nextLabel ?? 'Next lesson'} <ArrowRight size={12} />
              </Link>
            ) : null}
          </div>
        </div>
      ) : intro ? (
        <div className="border-b border-white/[0.05] bg-white/[0.015] px-3.5 py-2 text-[11px] leading-relaxed text-[#8fa0b6]">
          {intro}
        </div>
      ) : null}

      {tasks.length ? (
        <div className="border-b border-white/[0.05]">
          <div className="scroll-thin max-h-[168px] overflow-y-auto px-2 py-1.5">
            {results.map((result) => {
              const done = met.has(result.label)
              const open = hintFor === result.label
              return (
                <div key={result.label}>
                  <div className="flex items-center gap-2 rounded-lg px-1.5 py-1.5 hover:bg-white/[0.025]">
                    <span className={cx('task-circle', done && 'done')}>
                      {done ? <CircleCheck size={11} className="text-[#7cf29b]" /> : null}
                    </span>
                    <span className={cx('min-w-0 flex-1 text-[11.5px]', done ? 'text-[#7a8ba1] line-through decoration-[#7cf29b]/40' : 'text-[#c3cede]')}>
                      {result.label}
                    </span>
                    {!done && result.hint ? (
                      <button
                        className={cx('icon-btn !p-0.5', open ? 'text-[#fbbf24]' : 'text-[#586980]')}
                        onClick={() => setHintFor(open ? null : result.label)}
                        title="Show a hint"
                        aria-label="Show a hint"
                      >
                        <Lightbulb size={11} />
                      </button>
                    ) : null}
                    {done ? <span className="font-mono text-[8px] text-[#7cf29b]">done</span> : null}
                  </div>
                  {open && result.hint ? (
                    <div className="mb-1 ml-7 rounded-md border border-[#fbbf24]/20 bg-[#fbbf24]/[0.06] px-2 py-1.5 font-mono text-[9.5px] text-[#f5d58c]">
                      {result.hint}
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      ) : null}

      <div className={cx('p-2', variant === 'sandbox' ? '' : '')}>
        <Terminal
          lines={lines}
          prompt={prompt}
          onCommand={run}
          onReset={reset}
          onClear={() => setLines([])}
          suggestions={suggestions}
          className="h-[272px]"
        />
      </div>

      <div className="flex items-center gap-1 border-y border-white/[0.05] px-2 py-1">
        {(
          [
            { id: 'graph', label: 'Graph', icon: GitBranch },
            { id: 'files', label: 'Files', icon: FileCode2 },
            { id: 'status', label: 'Status', icon: Layers },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            className={cx('lab-tab', tab === item.id && 'active')}
            onClick={() => setTab(item.id)}
          >
            <item.icon size={11} /> {item.label}
            {item.id === 'status' && (status.staged.length || status.unstaged.length || status.untracked.length || status.conflicted.length) ? (
              <span className="h-1.5 w-1.5 rounded-full bg-[#fbbf24]" />
            ) : null}
          </button>
        ))}
        <span className="ml-auto font-mono text-[8.5px] text-[#4c5d72]">
          {state.remote ? 'origin connected' : 'local only'}
        </span>
      </div>

      <div className="h-[300px] min-h-0 overflow-hidden bg-[#05080e]/30">
        {tab === 'graph' ? (
          <div className="scroll-thin h-full overflow-y-auto p-2">
            <GitGraph state={state} compact />
          </div>
        ) : null}
        {tab === 'files' ? <FilePanel state={state} onChange={setState} /> : null}
        {tab === 'status' ? <StatusPanel state={state} /> : null}
      </div>

      <Modal
        open={solutionOpen}
        onClose={() => setSolutionOpen(false)}
        title="One way to solve this"
        footer={
          <>
            <button className="btn btn-ghost btn-sm" onClick={() => setSolutionOpen(false)}>
              I'll try it myself
            </button>
          </>
        }
      >
        <p className="mb-2 text-[11.5px] text-[#8fa0b6]">
          There is more than one correct path. Type these in the terminal — the simulator will tell you if a step is not needed.
        </p>
        <div className="space-y-1">
          {solution.map((command, index) => (
            <div key={`${command}-${index}`} className="flex items-center gap-2 rounded-md border border-white/[0.07] bg-white/[0.025] px-2 py-1.5">
              <span className="font-mono text-[9px] text-[#4c5d72]">{index + 1}</span>
              {command.startsWith('#') ? (
                <span className="font-mono text-[10px] text-[#64748b]">{command.slice(1).trim()}</span>
              ) : (
                <code className="inline-code !text-[10px]">{command}</code>
              )}
            </div>
          ))}
        </div>
      </Modal>
    </div>
  )
}

function StatusPanel({ state }: { state: RepoState }) {
  const status = getStatus(state)
  const Section = ({ label, items, tone }: { label: string; items: string[]; tone: string }) => (
    <div>
      <div className="mb-1 flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.14em]" style={{ color: tone }}>
        <CircleDot size={8} /> {label}
      </div>
      {items.length === 0 ? (
        <div className="pl-3 font-mono text-[9.5px] text-[#4c5d72]">—</div>
      ) : (
        <ul className="space-y-0.5 pl-3">
          {items.map((item) => (
            <li key={item} className="font-mono text-[9.5px] text-[#a9b7cb]">
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  )

  return (
    <div className="scroll-thin h-full overflow-y-auto p-3">
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-2">
          <div className="font-mono text-[8px] uppercase tracking-widest text-[#586980]">branch</div>
          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-[#7cf29b]">
            <GitBranch size={10} />
            {status.branch ?? (status.detached ? 'detached HEAD' : 'unborn')}
          </div>
          {status.upstream ? (
            <div className="mt-0.5 font-mono text-[9px] text-[#64748b]">
              {status.upstream} · ahead {status.ahead} · behind {status.behind}
            </div>
          ) : (
            <div className="mt-0.5 font-mono text-[9px] text-[#64748b]">no upstream yet</div>
          )}
        </div>
        <div className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-2">
          <div className="font-mono text-[8px] uppercase tracking-widest text-[#586980]">working tree</div>
          <div className={cx('mt-0.5 flex items-center gap-1.5 font-mono text-[11px]', status.clean ? 'text-[#7cf29b]' : 'text-[#fbbf24]')}>
            <CircleDot size={10} />
            {status.clean ? 'clean' : 'has changes'}
          </div>
          <div className="mt-0.5 flex items-center gap-2 font-mono text-[9px] text-[#64748b]">
            {state.remote ? (
              <>
                <span>origin</span>
                <span className="truncate">{state.remote.url.replace('https://github.com/', '')}</span>
              </>
            ) : (
              <span>no remote configured</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        <Section label="staged" items={status.staged.map((c) => `${statusBadge(c.kind)}  ${c.path}`)} tone="#7cf29b" />
        <Section label="not staged" items={status.unstaged.map((c) => `${statusBadge(c.kind)}  ${c.path}`)} tone="#fbbf24" />
        <Section label="untracked" items={status.untracked.map((path) => `?  ${path}`)} tone="#67e8f9" />
        <Section label="conflicted" items={status.conflicted.map((path) => `!  ${path}`)} tone="#fb7185" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="chip">stash {state.stash.length}</span>
        <span className="chip">{Object.keys(state.commits).length} commits</span>
        <span className="chip">{Object.keys(state.branches).length} branches</span>
        {status.merging ? <span className="chip chip-rose">merge in progress</span> : null}
      </div>

      {state.stash.length ? (
        <div className="mt-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-2.5 py-2">
          <div className="font-mono text-[8px] uppercase tracking-widest text-[#64748b]">stash list</div>
          {state.stash.map((entry, index) => (
            <div key={index} className="mt-1 font-mono text-[9.5px] text-[#c4b5fd]">
              stash@{'{' + (state.stash.length - index - 1) + '}'} {entry.message}
            </div>
          ))}
        </div>
      ) : null}

      {state.commandHistory.length ? (
        <div className="mt-3">
          <div className="mb-1 font-mono text-[8px] uppercase tracking-widest text-[#586980]">recent commands</div>
          <div className="flex flex-wrap gap-1">
            {state.commandHistory.slice(-5).map((command, index) => (
              <span key={`${command}-${index}`} className="rounded border border-white/[0.06] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[8.5px] text-[#8fa0b6]">
                {command}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

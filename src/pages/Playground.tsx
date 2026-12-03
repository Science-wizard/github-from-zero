import { useMemo, useState } from 'react'
import {
  CircleDot,
  FileCode2,
  GitBranch,
  GitCommitHorizontal,
  RotateCcw,
  Sparkles,
  TerminalSquare,
  Trash2,
  Wand2,
} from 'lucide-react'
import { FilePanel } from '../components/FilePanel'
import { GitGraph } from '../components/GitGraph'
import { Terminal } from '../components/Terminal'
import { cx } from '../components/ui'
import {
  createRepoState,
  currentBranch,
  getStatus,
  headCommitId,
  runCommand,
  type Line,
  type RepoState,
} from '../lib/git'
import {
  scenarioBranch,
  scenarioConflict,
  scenarioFirstRepo,
  scenarioMergeCommit,
  scenarioRebase,
  scenarioRemote,
  scenarioStash,
  scenarioUndo,
} from '../lib/scenarios'

type Preset = {
  id: string
  label: string
  blurb: string
  scenario: () => RepoState
  suggestions: string[]
  ideas: Array<{ label: string; command: string; what: string }>
}

const PRESETS: Preset[] = [
  {
    id: 'empty',
    label: 'Empty folder',
    blurb: 'Start with nothing and build a repo from scratch.',
    scenario: () => createRepoState('sandbox'),
    suggestions: ['git init', 'touch README.md', 'git add .', 'git commit -m "Initial commit"'],
    ideas: [
      { label: 'Create a repo', command: 'git init', what: 'Turns this folder into a Git repository.' },
      { label: 'Make a file', command: 'touch README.md', what: 'Adds a real file to the working tree.' },
      { label: 'First commit', command: 'git add . && git commit -m "Initial commit"', what: 'Stage everything, then save a snapshot.' },
    ],
  },
  {
    id: 'first',
    label: 'First repo',
    blurb: 'A small site with three files, not a repository yet.',
    scenario: scenarioFirstRepo,
    suggestions: ['git init', 'git status', 'git add .', 'git commit -m "First commit"', 'git log --oneline'],
    ideas: [
      { label: 'Read the state', command: 'git status', what: 'Untracked files appear before the first add.' },
      { label: 'Stage it all', command: 'git add .', what: 'Everything moves to the index.' },
      { label: 'Commit', command: 'git commit -m "First commit"', what: 'Watch the graph grow a node.' },
    ],
  },
  {
    id: 'branch',
    label: 'Branching',
    blurb: 'Three commits on main, ready to branch.',
    scenario: scenarioBranch,
    suggestions: ['git switch -c feature/nav', 'touch nav.md', 'git add nav.md', 'git commit -m "Add nav"', 'git switch main', 'git merge feature/nav'],
    ideas: [
      { label: 'Branch off', command: 'git switch -c feature/nav', what: 'A second lane appears in the graph.' },
      { label: 'Commit on the branch', command: 'touch nav.md && git add nav.md && git commit -m "Add nav"', what: 'Only this branch moves forward.' },
      { label: 'Merge it back', command: 'git switch main && git merge feature/nav', what: 'Fast-forward main to the branch tip.' },
    ],
  },
  {
    id: 'merge',
    label: 'Diverged branches',
    blurb: 'Both main and feature/pricing have moved. Merge them.',
    scenario: scenarioMergeCommit,
    suggestions: ['git log --oneline --graph', 'git merge feature/pricing', 'git log --oneline --graph', 'git status'],
    ideas: [
      { label: 'Merge the branch', command: 'git merge feature/pricing', what: 'Creates a real merge commit with two parents.' },
      { label: 'Inspect history', command: 'git log --oneline --graph', what: 'See the two lanes join.' },
      { label: 'Clean tree', command: 'git status', what: 'Merging does not touch your working tree here.' },
    ],
  },
  {
    id: 'remote',
    label: 'Remote + teammate',
    blurb: 'origin is connected and a teammate pushed a commit.',
    scenario: scenarioRemote,
    suggestions: ['git fetch', 'git status', 'git pull', 'git push', 'git log --oneline --graph'],
    ideas: [
      { label: 'Fetch first', command: 'git fetch', what: 'Downloads origin/main without touching your branch.' },
      { label: 'See the gap', command: 'git status', what: 'You are now behind origin/main.' },
      { label: 'Catch up', command: 'git pull', what: 'Fast-forward your main to the teammate commit.' },
      { label: 'Push', command: 'git push', what: 'Send any local commits back to origin.' },
    ],
  },
  {
    id: 'conflict',
    label: 'Conflict',
    blurb: 'Two branches edited the same price. Try the merge.',
    scenario: scenarioConflict,
    suggestions: ['git status', 'git merge feature/pricing', 'cat pricing.md', 'git merge --abort'],
    ideas: [
      { label: 'Trigger it', command: 'git merge feature/pricing', what: 'Git stops and asks which version wins.' },
      { label: 'Read the markers', command: 'cat pricing.md', what: 'Both sides appear between <<<<<<< and >>>>>>>.' },
      { label: 'Escape safely', command: 'git merge --abort', what: 'Everything returns to exactly how it was.' },
    ],
  },
  {
    id: 'stash',
    label: 'Stash',
    blurb: 'A half-finished README edit is sitting unstaged.',
    scenario: scenarioStash,
    suggestions: ['git status', 'git stash', 'git stash list', 'git stash pop', 'git diff'],
    ideas: [
      { label: 'Pocket the mess', command: 'git stash', what: 'The working tree becomes clean instantly.' },
      { label: 'Check the stash', command: 'git stash list', what: 'Your unfinished work waits on a shelf.' },
      { label: 'Bring it back', command: 'git stash pop', what: 'Restore it and remove it from the shelf.' },
    ],
  },
  {
    id: 'rebase',
    label: 'Rebase',
    blurb: 'feature/pricing is behind main. Replay it on top.',
    scenario: scenarioRebase,
    suggestions: ['git log --oneline --graph', 'git rebase main', 'git log --oneline --graph', 'git switch main', 'git merge feature/pricing'],
    ideas: [
      { label: 'Rebase', command: 'git rebase main', what: 'Replays your commits on top of main, one straight line.' },
      { label: 'Compare graphs', command: 'git log --oneline --graph', what: 'Notice there is no merge commit.' },
      { label: 'Then merge', command: 'git switch main && git merge feature/pricing', what: 'Now main fast-forwards to your work.' },
    ],
  },
  {
    id: 'undo',
    label: 'Undo',
    blurb: 'A broken link was committed. Practice taking it back.',
    scenario: scenarioUndo,
    suggestions: ['git log --oneline', 'git revert HEAD', 'git reset --soft HEAD~1', 'git reflog'],
    ideas: [
      { label: 'Revert safely', command: 'git revert HEAD --no-edit', what: 'Adds a new commit that undoes the old one.' },
      { label: 'Or reset', command: 'git reset --soft HEAD~1', what: 'Moves the branch back, keeps the changes staged.' },
      { label: 'Find anything', command: 'git reflog', what: 'Every place HEAD has been, even “lost” commits.' },
    ],
  },
]

const WELCOME: Line[] = [
  { text: 'This is a real Git engine running in your browser.', tone: 'muted' },
  { text: 'Pick a starting point above, then type commands or tap an idea.', tone: 'muted' },
]

export function Playground() {
  const [presetId, setPresetId] = useState(PRESETS[0].id)
  const preset = PRESETS.find((item) => item.id === presetId) ?? PRESETS[0]
  const [state, setState] = useState<RepoState>(() => preset.scenario())
  const [lines, setLines] = useState<Line[]>(WELCOME)
  const [tab, setTab] = useState<'graph' | 'files'>('graph')

  const status = useMemo(() => getStatus(state), [state])
  const branch = currentBranch(state)
  const prompt = `you@sandbox:~/ ${state.name}${branch ? ` (${branch})` : state.head.type === 'detached' ? ' (detached)' : ''} $`

  function loadPreset(id: string) {
    const next = PRESETS.find((item) => item.id === id) ?? PRESETS[0]
    setPresetId(id)
    setState(next.scenario())
    setLines([
      { text: `Loaded preset: ${next.label}.`, tone: 'success' },
      { text: next.blurb, tone: 'muted' },
      { text: '', tone: 'muted' },
    ])
    setTab('graph')
  }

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
    setState(preset.scenario())
    setLines(WELCOME)
  }

  return (
    <div className="mx-auto max-w-[1320px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">no instructions, no scoring</div>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.8rem)] font-semibold leading-[1.05] tracking-tight">
            The <span className="text-gradient">playground.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-[#8fa0b6]">
            Load a scenario and experiment. The terminal, the graph and the files all share one real repository state — so everything you break is real, and nothing you break matters.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip chip-mint">
            <Sparkles size={9} /> runs locally
          </span>
          <button className="btn btn-ghost btn-sm" onClick={reset}>
            <RotateCcw size={12} /> Reset preset
          </button>
        </div>
      </div>

      <div className="scroll-thin mt-6 flex gap-1.5 overflow-x-auto pb-1">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            onClick={() => loadPreset(item.id)}
            className={cx(
              'shrink-0 rounded-xl border px-3 py-2 text-left transition-colors',
              item.id === presetId
                ? 'border-[#7cf29b]/30 bg-[#7cf29b]/[0.08]'
                : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.15]',
            )}
          >
            <span className={cx('block text-[11.5px] font-medium', item.id === presetId ? 'text-[#d8ffe4]' : 'text-[#b9c6d8]')}>
              {item.label}
            </span>
            <span className="mt-0.5 block max-w-[160px] truncate font-mono text-[8.5px] text-[#64748b]">{item.blurb}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card flex min-h-[420px] flex-col overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.06] px-3.5 py-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#7cf29b]/10 text-[#7cf29b]">
              <TerminalSquare size={14} />
            </span>
            <div className="min-w-0">
              <div className="font-display text-[13px] font-semibold text-[#eef6ff]">{preset.label}</div>
              <div className="truncate font-mono text-[9px] text-[#64748b]">{preset.blurb}</div>
            </div>
            <span className="ml-auto chip !text-[9px]">
              <GitCommitHorizontal size={9} /> {Object.keys(state.commits).length}
            </span>
          </div>

          <div className="min-h-0 flex-1 p-2">
            <Terminal
              key={presetId}
              lines={lines}
              prompt={prompt}
              onCommand={run}
              onReset={reset}
              onClear={() => setLines([])}
              suggestions={preset.suggestions}
              className="h-full min-h-[330px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.05] px-3 py-2 font-mono text-[9px]">
            <span className="flex items-center gap-1 text-[#7cf29b]">
              <GitBranch size={9} /> {branch ?? 'unborn'}
            </span>
            <span className="text-[#4c5d72]">·</span>
            <span className={status.clean ? 'text-[#7cf29b]' : 'text-[#fbbf24]'}>
              {status.clean ? 'clean' : `${status.staged.length + status.unstaged.length + status.untracked.length + status.conflicted.length} changes`}
            </span>
            {status.ahead > 0 ? <span className="text-[#67e8f9]">↑{status.ahead}</span> : null}
            {status.behind > 0 ? <span className="text-[#fbbf24]">↓{status.behind}</span> : null}
            <span className="ml-auto text-[#4c5d72]">{state.remote ? 'origin connected' : 'local only'}</span>
          </div>
        </div>

        <div className="card flex min-h-[420px] flex-col overflow-hidden">
          <div className="flex items-center gap-1 border-b border-white/[0.06] px-2 py-1.5">
            <button className={cx('lab-tab', tab === 'graph' && 'active')} onClick={() => setTab('graph')}>
              <GitBranch size={11} /> Graph
            </button>
            <button className={cx('lab-tab', tab === 'files' && 'active')} onClick={() => setTab('files')}>
              <FileCode2 size={11} /> Files
            </button>
            <span className="ml-auto flex items-center gap-1 pr-1 font-mono text-[8.5px] text-[#4c5d72]">
              <CircleDot size={8} className="text-[#7cf29b]" />
              {headCommitId(state)?.slice(0, 7) ?? 'no commits'}
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            {tab === 'graph' ? (
              <div className="scroll-thin h-full overflow-y-auto p-2">
                <GitGraph state={state} compact />
              </div>
            ) : (
              <FilePanel state={state} onChange={setState} />
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 card p-4">
        <div className="flex items-center gap-2">
          <Wand2 size={14} className="text-[#a78bfa]" />
          <span className="font-display text-[13px] font-semibold text-[#eef6ff]">Things to try in this scenario</span>
          <span className="ml-auto font-mono text-[8.5px] text-[#586980]">tap to run</span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {preset.ideas.map((idea) => (
            <button
              key={idea.label}
              onClick={() => run(idea.command)}
              className="group rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-left transition-colors hover:border-[#a78bfa]/30 hover:bg-[#a78bfa]/[0.04]"
            >
              <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#dbe5f1]">
                <Sparkles size={10} className="text-[#a78bfa]" /> {idea.label}
              </div>
              <code className="mt-1.5 block truncate font-mono text-[9px] text-[#7cf29b]">{idea.command}</code>
              <div className="mt-1 text-[10.5px] leading-relaxed text-[#71829a]">{idea.what}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-[11.5px] text-[#8fa0b6]">
        <Trash2 size={13} className="text-[#fb7185]" />
        Nothing here touches your real files, real Git or your GitHub account. The whole repository is a JavaScript object.
        <span className="ml-auto font-mono text-[9px] text-[#586980]">tip: ↑ and ↓ walk your command history</span>
      </div>
    </div>
  )
}

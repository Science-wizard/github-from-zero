import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  BookOpen,
  Check,
  Cloud,
  Copy,
  GitBranch,
  GitMerge,
  Search,
  Sparkles,
  TerminalSquare,
  Undo2,
  Workflow,
} from 'lucide-react'
import { cx } from '../components/ui'

type Command = { cmd: string; what: string; tag?: string }

type Section = {
  id: string
  title: string
  blurb: string
  icon: typeof TerminalSquare
  tone: string
  commands: Command[]
}

const SECTIONS: Section[] = [
  {
    id: 'setup',
    title: 'Setup once',
    blurb: 'Identity, a new repo, or a copy of someone else’s.',
    icon: TerminalSquare,
    tone: '#7cf29b',
    commands: [
      { cmd: 'git config --global user.name "Your Name"', what: 'The name attached to every commit you make.' },
      { cmd: 'git config --global user.email "you@example.com"', what: 'The email attached to every commit.' },
      { cmd: 'git config --list', what: 'Check what Git currently thinks your settings are.' },
      { cmd: 'git init', what: 'Turn the current folder into a repository.' },
      { cmd: 'git clone <url>', what: 'Copy an existing repository, with all its history.' },
    ],
  },
  {
    id: 'daily',
    title: 'The daily loop',
    blurb: 'Status, diff, stage, commit. This is 80% of real Git.',
    icon: TerminalSquare,
    tone: '#67e8f9',
    commands: [
      { cmd: 'git status', what: 'What changed, what is staged, what branch am I on.' },
      { cmd: 'git diff', what: 'Unstaged changes, line by line.' },
      { cmd: 'git diff --staged', what: 'Exactly what would go into the next commit.' },
      { cmd: 'git add <file>', what: 'Stage one file for the next commit.' },
      { cmd: 'git add -A', what: 'Stage every change, including new and deleted files.' },
      { cmd: 'git commit -m "Message"', what: 'Save a snapshot with a short, present-tense message.' },
      { cmd: 'git log --oneline --graph --decorate', what: 'A compact visual history of where you have been.' },
    ],
  },
  {
    id: 'branches',
    title: 'Branches',
    blurb: 'Move between timelines without losing anything.',
    icon: GitBranch,
    tone: '#a78bfa',
    commands: [
      { cmd: 'git branch', what: 'List local branches; the starred one is current.' },
      { cmd: 'git switch -c feature/name', what: 'Create a branch and switch to it in one step.' },
      { cmd: 'git switch main', what: 'Move back to main. Uncommitted changes come with you.' },
      { cmd: 'git branch -d feature/name', what: 'Delete a branch that has already been merged.' },
      { cmd: 'git branch -a', what: 'List local and remote-tracking branches.' },
    ],
  },
  {
    id: 'remotes',
    title: 'Remotes & GitHub',
    blurb: 'Where your local repo meets everyone else’s.',
    icon: Cloud,
    tone: '#60a5fa',
    commands: [
      { cmd: 'git remote add origin <url>', what: 'Connect this repo to a remote named origin.' },
      { cmd: 'git remote -v', what: 'Show which URLs fetch and push use.' },
      { cmd: 'git push -u origin main', what: 'Push main and remember it as the upstream branch.' },
      { cmd: 'git push', what: 'Send your local commits to the upstream branch.' },
      { cmd: 'git fetch', what: 'Download remote changes without changing your files.' },
      { cmd: 'git pull', what: 'Fetch, then integrate the remote branch into yours.' },
    ],
  },
  {
    id: 'merge',
    title: 'Merging & pull requests',
    blurb: 'Combining work, and the review gate that protects main.',
    icon: GitMerge,
    tone: '#fbbf24',
    commands: [
      { cmd: 'git merge feature/name', what: 'Bring a branch into the one you are on.' },
      { cmd: 'git merge --no-ff feature/name', what: 'Always create a merge commit, even when fast-forward is possible.' },
      { cmd: 'git merge --abort', what: 'Undo a merge that went sideways, exactly as it was before.' },
      { cmd: 'git pull --rebase', what: 'Replay your local commits on top of the remote instead of merging.' },
    ],
  },
  {
    id: 'undo',
    title: 'Undo & repair',
    blurb: 'Almost nothing in Git is permanent — if you know the right door.',
    icon: Undo2,
    tone: '#fb7185',
    commands: [
      { cmd: 'git restore <file>', what: 'Throw away unstaged changes in a file.' },
      { cmd: 'git restore --staged <file>', what: 'Unstage a file, keeping the actual changes.' },
      { cmd: 'git commit --amend -m "Better message"', what: 'Replace the most recent commit. Only if it is not pushed.' },
      { cmd: 'git reset --soft HEAD~1', what: 'Undo the last commit, keep the changes staged.' },
      { cmd: 'git reset --mixed HEAD~1', what: 'Undo the last commit, keep the changes unstaged.' },
      { cmd: 'git reset --hard HEAD~1', what: 'Undo the last commit and delete the changes. Use with care.' },
      { cmd: 'git revert <commit>', what: 'Create a new commit that undoes an old one — safe on shared branches.' },
      { cmd: 'git reflog', what: 'Everywhere HEAD has been. Your safety net for “lost” commits.' },
    ],
  },
  {
    id: 'stash',
    title: 'Stash',
    blurb: 'A pocket for work that is not ready to commit.',
    icon: Archive,
    tone: '#c4b5fd',
    commands: [
      { cmd: 'git stash', what: 'Put uncommitted changes on a shelf and clean the tree.' },
      { cmd: 'git stash list', what: 'See everything waiting on the shelf.' },
      { cmd: 'git stash pop', what: 'Restore the newest stash and remove it from the list.' },
      { cmd: 'git stash apply', what: 'Restore a stash but keep a copy on the shelf.' },
      { cmd: 'git stash drop', what: 'Delete the newest stash without applying it.' },
    ],
  },
  {
    id: 'conflicts',
    title: 'Conflicts',
    blurb: 'Git is not angry. It is asking a question.',
    icon: AlertTriangle,
    tone: '#fbbf24',
    commands: [
      { cmd: 'git status', what: 'Lists the files Git could not merge automatically.' },
      { cmd: '<<<<<<< HEAD', what: 'Everything until ======= is your current branch’s version.' },
      { cmd: '=======', what: 'The divider between the two versions.' },
      { cmd: '>>>>>>> feature/name', what: 'Everything until here is the incoming branch’s version.' },
      { cmd: 'git add <file>', what: 'Tell Git the conflict is resolved and stage the result.' },
      { cmd: 'git commit', what: 'Complete the merge with the resolved file.' },
      { cmd: 'git merge --abort', what: 'Walk away and restore the pre-merge state.' },
    ],
  },
  {
    id: 'rebase',
    title: 'Rebase',
    blurb: 'A straight line, at the cost of rewriting history.',
    icon: Workflow,
    tone: '#a78bfa',
    commands: [
      { cmd: 'git rebase main', what: 'Replay your branch’s commits on top of main.' },
      { cmd: 'git rebase --continue', what: 'Keep going after resolving a rebase conflict.' },
      { cmd: 'git rebase --abort', what: 'Stop and return to the branch as it was.' },
      { cmd: 'git rebase -i HEAD~3', what: 'Squash, reword or reorder the last three commits.' },
    ],
  },
]

const RECIPES = [
  {
    title: 'Start a feature',
    tone: '#7cf29b',
    steps: ['git switch main', 'git pull', 'git switch -c feature/thing', 'git push -u origin feature/thing'],
  },
  {
    title: 'Ship a change',
    tone: '#67e8f9',
    steps: ['git status', 'git add -A', 'git commit -m "Add the thing"', 'git push'],
  },
  {
    title: 'Undo a pushed commit',
    tone: '#fb7185',
    steps: ['git revert <commit>', '# resolve if asked', 'git push'],
  },
  {
    title: 'Resolve a conflict',
    tone: '#fbbf24',
    steps: ['git status', '# edit the files', 'git add <file>', 'git commit'],
  },
]

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard
      ?.writeText(value)
      .then(() => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1400)
      })
      .catch(() => setCopied(false))
  }
  return (
    <button
      className="icon-btn !p-1"
      onClick={copy}
      title={`Copy: ${value}`}
      aria-label={`Copy ${value}`}
    >
      {copied ? <Check size={11} className="text-[#7cf29b]" /> : <Copy size={11} />}
    </button>
  )
}

export function Cheatsheet() {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return SECTIONS
    return SECTIONS.map((section) => {
      if (`${section.title} ${section.blurb}`.toLowerCase().includes(q)) return section
      return {
        ...section,
        commands: section.commands.filter((command) => `${command.cmd} ${command.what}`.toLowerCase().includes(q)),
      }
    }).filter((section) => section.commands.length > 0)
  }, [query])

  const total = SECTIONS.reduce((sum, section) => sum + section.commands.length, 0)

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">keep this open in a second tab</div>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.8rem)] font-semibold leading-[1.05] tracking-tight">
            The <span className="text-gradient">cheat sheet.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-[#8fa0b6]">
            {total} commands, grouped by what you are trying to do. Tap any command to copy it. Nothing here is trivia — it is the whole vocabulary you actually use.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/playground" className="btn btn-ghost btn-sm">
            <TerminalSquare size={12} /> Practise in the playground
          </Link>
        </div>
      </div>

      <div className="sticky top-0 z-20 -mx-1 mt-5 bg-[#05070c]/80 px-1 py-2 backdrop-blur-xl">
        <div className="flex items-center gap-2 rounded-xl border border-white/[0.09] bg-[#0b111c]/90 px-3 py-2">
          <Search size={14} className="text-[#7cf29b]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search commands, e.g. “undo”, “stash”, “remote”…"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[#eef6ff] outline-none placeholder:text-[#586980]"
          />
          {query ? (
            <button className="icon-btn !p-1" onClick={() => setQuery('')} aria-label="Clear search">
              ×
            </button>
          ) : (
            <span className="hidden font-mono text-[8.5px] text-[#586980] sm:block">{total} commands</span>
          )}
        </div>
        <div className="scroll-thin mt-1.5 flex gap-1 overflow-x-auto pb-1">
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' })}
              className="shrink-0 rounded-full border border-white/[0.07] bg-white/[0.02] px-2.5 py-1 font-mono text-[9px] text-[#8fa0b6] transition-colors hover:border-white/[0.16] hover:text-[#eef6ff]"
            >
              {section.title}
            </button>
          ))}
        </div>
      </div>

      {query && filtered.length === 0 ? (
        <div className="card mt-5 p-10 text-center">
          <div className="font-display text-lg text-[#eef6ff]">No command matches “{query}”.</div>
          <p className="mt-1 text-[12px] text-[#8fa0b6]">Try a broader word, or browse the sections above.</p>
        </div>
      ) : null}

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {filtered.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="card scroll-mt-32 overflow-hidden"
          >
            <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-4 py-3">
              <span
                className="grid h-7 w-7 place-items-center rounded-lg border"
                style={{ color: section.tone, borderColor: `${section.tone}33`, background: `${section.tone}10` }}
              >
                <section.icon size={14} />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-[13px] font-semibold text-[#eef6ff]">{section.title}</h2>
                <p className="truncate text-[10.5px] text-[#71829a]">{section.blurb}</p>
              </div>
              <span className="ml-auto font-mono text-[8.5px] text-[#4c5d72]">{section.commands.length}</span>
            </div>
            <div className="divide-y divide-white/[0.045]">
              {section.commands.map((command) => (
                <div key={command.cmd} className="group flex items-start gap-2 px-3 py-2 transition-colors hover:bg-white/[0.02]">
                  <div className="min-w-0 flex-1">
                    <code className="block break-words font-mono text-[10.5px] text-[#c9f7d5]">{command.cmd}</code>
                    <div className="mt-0.5 text-[10.5px] leading-relaxed text-[#71829a]">{command.what}</div>
                  </div>
                  <CopyButton value={command.cmd} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-8">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-[#a78bfa]" />
          <h2 className="font-display text-[16px] font-semibold text-[#eef6ff]">Four recipes worth memorising</h2>
          <span className="ml-auto font-mono text-[9px] text-[#586980]">the order matters</span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {RECIPES.map((recipe) => (
            <div key={recipe.title} className="card overflow-hidden">
              <div className="border-b border-white/[0.06] px-3 py-2">
                <div className="flex items-center gap-1.5 font-display text-[11.5px] font-semibold" style={{ color: recipe.tone }}>
                  <GitMerge size={11} /> {recipe.title}
                </div>
              </div>
              <div className="space-y-1 px-3 py-2.5">
                {recipe.steps.map((step) => (
                  <div key={step} className={cx('font-mono text-[9.5px]', step.startsWith('#') ? 'text-[#586980]' : 'text-[#c3cede]')}>
                    {step.startsWith('#') ? step : <span><span className="text-[#7cf29b]">$</span> {step}</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-[#7cf29b]/20 bg-[#7cf29b]/[0.04] px-4 py-3.5">
        <BookOpen size={15} className="text-[#7cf29b]" />
        <span className="text-[11.5px] text-[#c3cede]">
          Reading is not the same as doing. Every command here has a scenario in the playground.
        </span>
        <Link to="/playground" className="btn btn-soft btn-sm ml-auto">
          Open the playground <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  )
}

import { diffSummary, diffTrees, unifiedDiff } from './diff'

/* ------------------------------------------------------------------ *
 *  A tiny, honest Git simulator.
 *
 *  It models the pieces beginners actually need to see:
 *  a working tree, an index (staging area), commits, branches, HEAD,
 *  a remote and its tracking refs, stashes, and conflicts.
 * ------------------------------------------------------------------ */

export type Tone = 'default' | 'muted' | 'success' | 'error' | 'warn' | 'accent' | 'bold' | 'magenta'

export type Segment = { text: string; tone?: Tone }
export type Line = { text: string; tone?: Tone; parts?: Segment[] }

export type Commit = {
  id: string
  message: string
  parents: string[]
  author: string
  time: number
  files: Record<string, string>
}

export type Head = { type: 'branch'; name: string } | { type: 'detached'; id: string }

export type MergeConflict = {
  paths: string[]
  mergeHead: string
  label: string
  message: string
  oursFiles: Record<string, string>
  oursIndex: Record<string, string>
}

export type StashEntry = {
  message: string
  files: Record<string, string>
  index: Record<string, string>
  branch: string
}

export type Remote = {
  name: string
  url: string
  branches: Record<string, string>
}

export type RepoState = {
  name: string
  initialized: boolean
  user: { name: string; email: string }
  files: Record<string, string>
  index: Record<string, string>
  commits: Record<string, Commit>
  order: string[]
  seq: number
  branches: Record<string, string>
  head: Head
  remote: Remote | null
  tracking: Record<string, string>
  stash: StashEntry[]
  conflict: MergeConflict | null
  commandHistory: string[]
  createdAt: number
}

export type CommandResult = {
  state: RepoState
  lines: Line[]
  clear?: boolean
}

export type ChangeKind = 'added' | 'modified' | 'deleted'
export type Change = { path: string; kind: ChangeKind }

export type StatusReport = {
  branch: string | null
  unborn: boolean
  detached: boolean
  staged: Change[]
  unstaged: Change[]
  untracked: string[]
  conflicted: string[]
  clean: boolean
  ahead: number
  behind: number
  upstream: string | null
  merging: boolean
}

/* ------------------------------- utils ------------------------------- */

export function createRepoState(name = 'hello-git'): RepoState {
  return {
    name,
    initialized: false,
    user: { name: 'you', email: 'you@example.com' },
    files: {},
    index: {},
    commits: {},
    order: [],
    seq: 0,
    branches: {},
    head: { type: 'branch', name: 'main' },
    remote: null,
    tracking: {},
    stash: [],
    conflict: null,
    commandHistory: [],
    createdAt: Date.now(),
  }
}

export function cloneRepo(state: RepoState): RepoState {
  return structuredClone(state)
}

export function headCommitId(s: RepoState): string | null {
  if (s.head.type === 'detached') return s.commits[s.head.id] ? s.head.id : null
  return s.branches[s.head.name] || null
}

export function headCommit(s: RepoState): Commit | null {
  const id = headCommitId(s)
  return id ? s.commits[id] ?? null : null
}

export function currentBranch(s: RepoState): string | null {
  return s.head.type === 'branch' ? s.head.name : null
}

export function resolveRef(s: RepoState, ref: string): string | null {
  if (!ref) return null
  if (ref === 'HEAD') return headCommitId(s)
  const tilde = ref.match(/^(.*?)(~+)(\d*)$/)
  if (tilde) {
    const base = resolveRef(s, tilde[1] || 'HEAD')
    if (!base) return null
    const steps = tilde[3] ? Number(tilde[3]) : tilde[2].length
    let id: string | null = base
    for (let i = 0; i < steps; i++) {
      const c: Commit | null = id ? s.commits[id] : null
      id = c?.parents[0] ?? null
      if (!id) return null
    }
    return id
  }
  const caret = ref.match(/^(.*?)\^(\d*)$/)
  if (caret) {
    const base = resolveRef(s, caret[1] || 'HEAD')
    if (!base) return null
    return s.commits[base]?.parents[0] ?? null
  }
  if (s.branches[ref] !== undefined) return s.branches[ref] || null
  if (ref.startsWith('origin/')) {
    const b = ref.slice('origin/'.length)
    return s.tracking[ref] ?? s.remote?.branches[b] ?? null
  }
  if (s.tracking[ref]) return s.tracking[ref]
  if (s.commits[ref]) return ref
  const match = Object.keys(s.commits).find((id) => id.startsWith(ref))
  return match ?? null
}

export function ancestors(s: RepoState, id: string): Set<string> {
  const seen = new Set<string>()
  const stack = [id]
  while (stack.length) {
    const cur = stack.pop()!
    if (seen.has(cur) || !s.commits[cur]) continue
    seen.add(cur)
    for (const p of s.commits[cur].parents) stack.push(p)
  }
  return seen
}

export function isAncestor(s: RepoState, ancestor: string, descendant: string): boolean {
  if (!ancestor) return false
  return ancestors(s, descendant).has(ancestor)
}

function mergeBase(s: RepoState, a: string, b: string): string | null {
  const aAnc = ancestors(s, a)
  const bAnc = ancestors(s, b)
  let best: string | null = null
  for (const id of aAnc) {
    if (!bAnc.has(id)) continue
    if (!best || orderIndex(s, id) > orderIndex(s, best)) best = id
  }
  return best
}

function orderIndex(s: RepoState, id: string): number {
  return s.order.indexOf(id)
}

function makeCommit(
  s: RepoState,
  opts: { message: string; parents: string[]; files: Record<string, string>; author?: string; time?: number },
): Commit {
  s.seq += 1
  let h = 0x811c9dc5
  const seed = `${s.seq}:${Date.now()}:${opts.message}:${opts.parents.join(',')}`
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  let id = (h >>> 0).toString(16).padStart(8, '0').slice(0, 7)
  let guard = 0
  while (s.commits[id]) {
    h = Math.imul(h + 0x9e3779b1, 0x01000193)
    id = (h >>> 0).toString(16).padStart(8, '0').slice(0, 7)
    if (++guard > 200) id = (s.seq + guard).toString(16).padStart(7, '0')
  }
  const commit: Commit = {
    id,
    message: opts.message,
    parents: opts.parents.filter(Boolean),
    author: opts.author ?? s.user.name,
    time: opts.time ?? Date.now() + s.seq,
    files: opts.files,
  }
  s.commits[id] = commit
  s.order.push(id)
  return commit
}

export function getLog(s: RepoState, ref = 'HEAD', all = false): string[] {
  const tips = new Set<string>()
  if (all) {
    for (const id of Object.values(s.branches)) if (id) tips.add(id)
    for (const id of Object.values(s.tracking)) if (id) tips.add(id)
    if (s.remote) for (const id of Object.values(s.remote.branches)) if (id) tips.add(id)
  } else {
    const id = ref === 'HEAD' ? headCommitId(s) : resolveRef(s, ref)
    if (id) tips.add(id)
  }
  const seen = new Set<string>()
  for (const tip of tips) for (const id of ancestors(s, tip)) seen.add(id)
  return Array.from(seen).sort((a, b) => orderIndex(s, b) - orderIndex(s, a))
}

export function getBranches(s: RepoState): Array<{ name: string; tip: string; current: boolean }> {
  return Object.entries(s.branches)
    .map(([name, tip]) => ({ name, tip, current: s.head.type === 'branch' && s.head.name === name }))
    .sort((a, b) => {
      if (a.name === 'main') return -1
      if (b.name === 'main') return 1
      if (a.current !== b.current) return a.current ? -1 : 1
      return a.name.localeCompare(b.name)
    })
}

export function decorations(s: RepoState, id: string): string[] {
  const out: string[] = []
  const current = currentBranch(s)
  for (const { name } of getBranches(s)) {
    if (s.branches[name] !== id) continue
    out.push(name === current ? `HEAD -> ${name}` : name)
  }
  if (!current && s.head.type === 'detached' && s.head.id === id) out.push('HEAD (detached)')
  if (s.remote) {
    for (const [name, tip] of Object.entries(s.remote.branches)) {
      if (tip === id) out.push(`origin/${name}`)
    }
  }
  return out
}

export function getStatus(s: RepoState): StatusReport {
  const headId = headCommitId(s)
  const headFiles = headId ? s.commits[headId].files : {}
  const branch = currentBranch(s)
  const conflicted = s.conflict ? [...s.conflict.paths] : []
  const conflictSet = new Set(conflicted)

  const staged: Change[] = []
  for (const path of new Set([...Object.keys(s.index), ...Object.keys(headFiles)])) {
    if (conflictSet.has(path)) continue
    const a = headFiles[path]
    const b = s.index[path]
    if (a === b) continue
    if (a === undefined) staged.push({ path, kind: 'added' })
    else if (b === undefined) staged.push({ path, kind: 'deleted' })
    else staged.push({ path, kind: 'modified' })
  }

  const unstaged: Change[] = []
  const untracked: string[] = []
  for (const path of new Set([...Object.keys(s.files), ...Object.keys(s.index)])) {
    if (conflictSet.has(path)) continue
    if (path in s.index) {
      const a = s.index[path]
      const b = s.files[path]
      if (a === b) continue
      if (b === undefined) unstaged.push({ path, kind: 'deleted' })
      else unstaged.push({ path, kind: 'modified' })
    } else if (path in s.files && !(path in headFiles)) {
      untracked.push(path)
    }
  }
  for (const path of Object.keys(s.files)) {
    if (!(path in s.index) && !(path in headFiles) && !conflictSet.has(path) && !untracked.includes(path)) {
      untracked.push(path)
    }
  }

  let ahead = 0
  let behind = 0
  let upstream: string | null = null
  if (branch) {
    const key = `origin/${branch}`
    const remoteTip = s.tracking[key]
    if (remoteTip) {
      upstream = key
      const local = headId ? ancestors(s, headId) : new Set<string>()
      const remote = ancestors(s, remoteTip)
      for (const id of local) if (!remote.has(id)) ahead++
      for (const id of remote) if (!local.has(id)) behind++
    }
  }

  return {
    branch,
    unborn: !headId,
    detached: s.head.type === 'detached',
    staged: staged.sort((a, b) => a.path.localeCompare(b.path)),
    unstaged: unstaged.sort((a, b) => a.path.localeCompare(b.path)),
    untracked: untracked.sort(),
    conflicted,
    clean: staged.length === 0 && unstaged.length === 0 && untracked.length === 0 && conflicted.length === 0,
    ahead,
    behind,
    upstream,
    merging: Boolean(s.conflict),
  }
}

export function commitCount(s: RepoState, ref = 'HEAD'): number {
  const id = ref === 'HEAD' ? headCommitId(s) : resolveRef(s, ref)
  return id ? ancestors(s, id).size : 0
}

export function getPrompt(s: RepoState): string {
  return `you@zero:~/ ${s.name === 'hello-git' ? '' : ''}$`
}

export function fileStatus(s: RepoState, path: string): 'staged' | 'modified' | 'untracked' | 'clean' | 'conflict' | 'deleted' {
  const st = getStatus(s)
  if (st.conflicted.includes(path)) return 'conflict'
  if (st.staged.some((c) => c.path === path)) return 'staged'
  if (st.untracked.includes(path)) return 'untracked'
  if (st.unstaged.some((c) => c.path === path)) return path in s.files ? 'modified' : 'deleted'
  return 'clean'
}

/* --------------------------- state helpers --------------------------- */

export function writeWorkingFile(state: RepoState, path: string, content: string): RepoState {
  const s = cloneRepo(state)
  s.files[path] = content
  return s
}

export function deleteWorkingFile(state: RepoState, path: string): RepoState {
  const s = cloneRepo(state)
  delete s.files[path]
  return s
}

export function stagePath(state: RepoState, path: string): RepoState {
  const s = cloneRepo(state)
  if (path in s.files) s.index[path] = s.files[path]
  else if (path in s.index || (headCommit(s)?.files[path] !== undefined)) delete s.index[path]
  if (s.conflict) {
    s.conflict.paths = s.conflict.paths.filter((p) => p !== path)
  }
  return s
}

export function unstagePath(state: RepoState, path: string): RepoState {
  const s = cloneRepo(state)
  const headFiles = headCommit(s)?.files ?? {}
  if (path in headFiles) s.index[path] = headFiles[path]
  else delete s.index[path]
  return s
}

/* ---------------------------- scenario kit ---------------------------- */

export function runSteps(state: RepoState, commands: string[]): RepoState {
  let s = state
  for (const command of commands) {
    s = runCommand(s, command, { record: false }).state
  }
  return s
}

/** Simulate a teammate pushing a commit to origin/main. */
export function teammateCommit(
  state: RepoState,
  opts: { message: string; files?: Record<string, string>; author?: string },
): RepoState {
  const s = cloneRepo(state)
  if (!s.remote) {
    s.remote = { name: 'origin', url: `https://github.com/you/${s.name}.git`, branches: {} }
  }
  const baseId = s.remote.branches.main ?? s.tracking['origin/main'] ?? headCommitId(s) ?? null
  const baseFiles = baseId ? s.commits[baseId]?.files ?? {} : {}
  const commit = makeCommit(s, {
    message: opts.message,
    parents: baseId ? [baseId] : [],
    files: { ...baseFiles, ...(opts.files ?? {}) },
    author: opts.author ?? 'Maya Chen',
  })
  s.remote.branches.main = commit.id
  return s
}

/* ------------------------------ shell ------------------------------ */

export function tokenize(input: string): string[] {
  const tokens: string[] = []
  let cur = ''
  let quote: '"' | "'" | null = null
  let has = false
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (quote) {
      if (ch === quote) quote = null
      else cur += ch
    } else if (ch === '"' || ch === "'") {
      quote = ch
      has = true
    } else if (/\s/.test(ch)) {
      if (has || cur) tokens.push(cur)
      cur = ''
      has = false
    } else {
      cur += ch
      has = true
    }
  }
  if (has || cur) tokens.push(cur)
  return tokens
}

/* ------------------------------ commands ------------------------------ */

const ok = (text: string): Line => ({ text, tone: 'success' })
const err = (text: string): Line => ({ text, tone: 'error' })
const muted = (text: string): Line => ({ text, tone: 'muted' })
const warn = (text: string): Line => ({ text, tone: 'warn' })
const accent = (text: string): Line => ({ text, tone: 'accent' })
const blank = (): Line => ({ text: '' })

export function runCommand(state: RepoState, raw: string, opts: { record?: boolean } = {}): CommandResult {
  const record = opts.record ?? true
  const input = raw.trim()
  if (!input) return { state, lines: [] }

  const result = execCommand(state, input, record)
  // Only successful commands count toward lesson checks, so a command run in the
  // wrong state (or with a typo) cannot tick a task off. Error-toned output like
  // an untracked-file listing is still a successful `git status`, so we look for
  // the text Git uses for actual failures.
  if (record && !hasFailed(result.lines)) {
    result.state.commandHistory = [...result.state.commandHistory, input]
  }
  return result
}

function hasFailed(lines: Line[]): boolean {
  return lines.some(
    (line) =>
      line.tone === 'error' &&
      /^(fatal:|error:|command not found|usage:|bash:|cat:|touch:|rm:|merge:|git:)/i.test(line.text.trim()),
  )
}

function execCommand(state: RepoState, input: string, record: boolean): CommandResult {
  // A tiny shell convenience: `git add -A && git commit -m "..."`.
  if (input.includes('&&')) {
    const parts = input
      .split(/\s*&&\s*/)
      .map((part) => part.trim())
      .filter(Boolean)
    let current = state
    const lines: Line[] = []
    for (const part of parts) {
      const result = execCommand(current, part, record)
      current = result.state
      lines.push(...result.lines)
      if (result.clear) return { state: current, lines: [], clear: true }
      if (result.lines.some((line) => line.tone === 'error')) break
    }
    return { state: current, lines }
  }

  const base = record ? cloneRepo(state) : state

  const tokens = tokenize(input)
  const first = tokens[0]

  if (first === 'clear' || first === 'cls') return { state: base, lines: [], clear: true }

  if (first === 'ls') {
    const files = Object.keys(base.files).sort()
    if (!files.length) return { state: base, lines: [muted('No files here yet. Try `touch README.md`.')] }
    return { state: base, lines: files.map((f) => ({ text: f, tone: base.index[f] !== undefined ? 'success' : 'default' })) }
  }

  if (first === 'cat') {
    const path = tokens[1]
    if (!path) return { state: base, lines: [err('cat: missing file name')] }
    if (!(path in base.files)) return { state: base, lines: [err(`cat: ${path}: No such file or directory`)] }
    return { state: base, lines: (base.files[path] || '(empty file)').replace(/\n$/, '').split('\n').map((text) => ({ text })) }
  }

  if (first === 'touch') {
    if (!base.initialized) return { state: base, lines: [err('Not a git repository. Run `git init` first.')] }
    const s = cloneRepo(base)
    const paths = tokens.slice(1).filter((t) => !t.startsWith('-'))
    if (!paths.length) return { state: base, lines: [err('touch: missing file name')] }
    for (const p of paths) if (!(p in s.files)) s.files[p] = ''
    return { state: s, lines: paths.map((p) => muted(`created ${p}`)) }
  }

  if (first === 'echo') {
    const gt = tokens.findIndex((t) => t === '>' || t === '>>')
    if (gt === -1) return { state: base, lines: [{ text: tokens.slice(1).join(' ') }] }
    const append = tokens[gt] === '>>'
    const content = tokens.slice(1, gt).join(' ')
    const path = tokens[gt + 1]
    if (!path) return { state: base, lines: [err('bash: syntax error near unexpected token `newline`')] }
    if (!base.initialized) return { state: base, lines: [err('Not a git repository. Run `git init` first.')] }
    const s = cloneRepo(base)
    const prev = append ? s.files[path] ?? '' : ''
    s.files[path] = prev ? `${prev.replace(/\n$/, '')}\n${content}\n` : `${content}\n`
    return { state: s, lines: [muted(`wrote ${path}`)] }
  }

  if (first === 'pwd') return { state: base, lines: [{ text: `/home/you/${base.name}` }] }

  if (first === 'help') {
    return {
      state: base,
      lines: [
        { text: 'Available in this simulator:', tone: 'bold' },
        { text: '  git init · status · add · commit · log · diff · branch · checkout/switch' },
        { text: '  git merge · remote · push · pull · fetch · stash · reset · revert · rebase' },
        { text: '  git clone · config · restore · rm' },
        { text: '' },
        { text: '  ls · cat <file> · touch <file> · echo "hi" > file.md · clear' },
        { text: '' },
        muted('Tip: the visual graph updates after every command, so you can see what changed.'),
      ],
    }
  }

  if (first !== 'git') {
    return { state: base, lines: [err(`command not found: ${first}`), muted('This is a Git playground — try `git status` or `help`.')] }
  }

  if (tokens.length === 1) {
    return {
      state: base,
      lines: [
        { text: 'usage: git <command> [<args>]', tone: 'bold' },
        { text: '' },
        { text: 'Common commands:', tone: 'muted' },
        { text: '   init     Create an empty repository' },
        { text: '   status   See what has changed' },
        { text: '   add      Stage changes' },
        { text: '   commit   Save a snapshot' },
        { text: '   log      Read the history' },
        { text: '   branch   List or create branches' },
        { text: '   switch   Move between branches' },
        { text: '   merge    Combine branches' },
        { text: '   push     Upload commits to a remote' },
        muted('Type `help` for everything this simulator supports.'),
      ],
    }
  }

  const cmd = tokens[1]
  const args = tokens.slice(2)
  const s = cloneRepo(base)

  if (cmd === '--version' || cmd === 'version') {
    return { state: s, lines: [{ text: 'git version 2.45.2 (GitHub From Zero simulator)' }] }
  }

  if (cmd === 'help') {
    return {
      state: s,
      lines: [
        { text: `Help for \`git ${args[0] ?? ''}\``, tone: 'bold' },
        muted('This playground supports the commands in the cheat sheet. Try `help` for the full list.'),
      ],
    }
  }

  if (cmd === 'clone') {
    if (s.initialized) {
      return { state: s, lines: [err(`fatal: destination path '${s.name}' already exists and is not an empty directory.`)] }
    }
    const url = args[0] ?? 'https://github.com/octocat/hello-world.git'
    const name = (url.split('/').pop() || 'hello-world').replace(/\.git$/, '')
    const fresh = createRepoState(name)
    fresh.initialized = true
    fresh.user = s.user
    fresh.commandHistory = s.commandHistory
    fresh.head = { type: 'branch', name: 'main' }
    const c1 = makeCommit(fresh, {
      message: 'Initial commit',
      parents: [],
      author: 'Octocat',
      files: { 'README.md': '# Hello World\n\nWelcome to your first repository.\n' },
    })
    const c2 = makeCommit(fresh, {
      message: 'Add project notes',
      parents: [c1.id],
      author: 'Octocat',
      files: {
        ...c1.files,
        'notes.md': '# Notes\n\n- Clone the repo\n- Make a branch\n- Open a pull request\n',
      },
    })
    fresh.branches.main = c2.id
    fresh.files = { ...c2.files }
    fresh.index = { ...c2.files }
    fresh.remote = { name: 'origin', url, branches: { main: c2.id } }
    fresh.tracking = { 'origin/main': c2.id }
    return {
      state: fresh,
      lines: [
        { text: `Cloning into '${name}'...` },
        muted('remote: Enumerating objects: 6, done.'),
        muted('remote: Counting objects: 100% (6/6), done.'),
        muted('Receiving objects: 100% (6/6), 1.42 KiB | 1.42 MiB/s, done.'),
        ok(`Cloned ${name} — 2 commits, 2 files.`),
        muted('Try `git log --oneline` and `ls`.'),
      ],
    }
  }

  if (!s.initialized && cmd !== 'init' && cmd !== 'config') {
    return {
      state: base,
      lines: [
        err('fatal: not a git repository (or any of the parent directories): .git'),
        muted('Run `git init` to turn this folder into a repository.'),
      ],
    }
  }

  switch (cmd) {
    case 'init': {
      const branchFlag = args.indexOf('-b') !== -1 ? args[args.indexOf('-b') + 1] : null
      const initial = branchFlag || 'main'
      if (s.initialized) {
        return { state: s, lines: [muted(`Reinitialized existing Git repository in /home/you/${s.name}/.git/`)] }
      }
      s.initialized = true
      s.head = { type: 'branch', name: initial }
      s.branches = { [initial]: '' }
      s.index = {}
      return {
        state: s,
        lines: [
          ok(`Initialized empty Git repository in /home/you/${s.name}/.git/`),
          blank(),
          { text: `You are on branch "${initial}". It has no commits yet.`, tone: 'muted' },
          muted('Next: create a file, then `git add` and `git commit`.'),
        ],
      }
    }

    case 'status': {
      const short = args.includes('-s') || args.includes('--short')
      return { state: s, lines: statusLines(s, short) }
    }

    case 'add': {
      const specs = args.filter((a) => !a.startsWith('-'))
      const all = args.includes('-A') || args.includes('--all') || specs.includes('.') || specs.includes('*')
      if (!specs.length && !all) {
        return { state: base, lines: [muted('Nothing specified, nothing added.'), muted('hint: try `git add .` or `git add README.md`')] }
      }
      const touched: string[] = []
      if (all) {
        for (const path of Object.keys(s.files)) {
          if (s.index[path] !== s.files[path]) {
            s.index[path] = s.files[path]
            touched.push(path)
          }
        }
        for (const path of Object.keys(s.index)) {
          if (!(path in s.files)) {
            delete s.index[path]
            touched.push(path)
          }
        }
        if (s.conflict) s.conflict.paths = []
      } else {
        for (const spec of specs) {
          if (spec in s.files) {
            if (s.index[spec] !== s.files[spec]) {
              s.index[spec] = s.files[spec]
              touched.push(spec)
            }
          } else if (spec in s.index || headCommit(s)?.files[spec] !== undefined) {
            delete s.index[spec]
            touched.push(spec)
          } else {
            return { state: base, lines: [err(`fatal: pathspec '${spec}' did not match any files`)] }
          }
          if (s.conflict) s.conflict.paths = s.conflict.paths.filter((p) => p !== spec)
        }
      }
      return {
        state: s,
        lines: touched.length
          ? touched.map((p) => muted(`staged ${p}`))
          : [muted('Nothing to stage — those files already match the index.')],
      }
    }

    case 'commit': {
      let message = ''
      const mIdx = args.indexOf('-m')
      const messageIdx = args.indexOf('--message')
      if (mIdx !== -1) message = args[mIdx + 1] ?? ''
      else if (messageIdx !== -1) message = args[messageIdx + 1] ?? ''
      const allFlag = args.includes('-a') || args.includes('-am') || args.includes('--all')
      if (args.includes('-am')) {
        const i = args.indexOf('-am')
        if (!message && args[i + 1]) message = args[i + 1]
      }
      if (allFlag) {
        for (const path of Object.keys(s.index)) {
          if (path in s.files) s.index[path] = s.files[path]
          else delete s.index[path]
        }
      }
      if (s.conflict && s.conflict.paths.length) {
        return {
          state: base,
          lines: [
            err('error: Committing is not possible because you have unmerged files.'),
            muted('hint: Fix them up in the work tree, then `git add <file>` and commit.'),
            ...s.conflict.paths.map((p) => warn(`  both modified: ${p}`)),
          ],
        }
      }
      const st = getStatus(s)
      if (!st.staged.length && !st.conflicted.length && !(s.conflict && s.conflict.paths.length === 0)) {
        if (!st.unstaged.length && !st.untracked.length) {
          return { state: base, lines: [{ text: `On branch ${st.branch ?? 'main'}`, tone: 'default' }, ok('nothing to commit, working tree clean')] }
        }
        return {
          state: base,
          lines: [
            { text: `On branch ${st.branch ?? 'main'}` },
            muted('no changes added to commit (use "git add" or "git commit -a")'),
            ...st.unstaged.map((c) => warn(`  ${c.kind}: ${c.path}`)),
            ...st.untracked.map((p) => muted(`  untracked: ${p}`)),
          ],
        }
      }
      if (!message) message = s.conflict?.message ?? ''
      if (!message.trim()) {
        return {
          state: base,
          lines: [
            err('error: Aborting commit due to empty commit message.'),
            muted('Add one with the -m flag: git commit -m "Describe your change"'),
          ],
        }
      }
      const headId = headCommitId(s)
      const parents: string[] = headId ? [headId] : []
      if (s.conflict && s.conflict.paths.length === 0) parents.push(s.conflict.mergeHead)
      const newFiles = { ...s.index }
      const before = headCommit(s)?.files ?? {}
      const summary = diffSummary(before, newFiles)
      const commit = makeCommit(s, { message: message.trim(), parents, files: newFiles })
      if (s.head.type === 'branch') s.branches[s.head.name] = commit.id
      else s.head = { type: 'detached', id: commit.id }
      s.index = { ...newFiles }
      s.conflict = null
      const ref = currentBranch(s) ?? 'detached HEAD'
      const lines: Line[] = [
        {
          text: '',
          parts: [
            { text: `[${ref} `, tone: 'bold' },
            { text: commit.id, tone: 'accent' },
            { text: `] ${commit.message}`, tone: 'bold' },
          ],
        },
      ]
      if (summary.files) {
        lines.push(
          muted(
            ` ${summary.files} file${summary.files === 1 ? '' : 's'} changed, ${summary.additions} insertion${
              summary.additions === 1 ? '' : 's'
            }(+), ${summary.deletions} deletion${summary.deletions === 1 ? '' : 's'}(-)`,
          ),
        )
      }
      for (const path of Object.keys(newFiles)) {
        if (!(path in before)) lines.push(muted(` create mode 100644 ${path}`))
      }
      if (parents.length > 1) {
        lines.push(muted('This is a merge commit — it has two parents. Look at the graph!'))
      }
      return { state: s, lines }
    }

    case 'log': {
      const oneline = args.includes('--oneline') || args.includes('--pretty=oneline')
      const graph = args.includes('--graph')
      const all = args.includes('--all')
      const nIdx = args.findIndex((a) => a === '-n' || a === '--max-count')
      let limit = 0
      if (nIdx !== -1) limit = Number(args[nIdx + 1]) || 0
      const dashN = args.find((a) => /^-\d+$/.test(a))
      if (dashN) limit = Number(dashN.slice(1))
      if (!headCommitId(s) && !all) {
        return { state: base, lines: [err(`fatal: your current branch '${currentBranch(s) ?? 'HEAD'}' does not have any commits yet`)] }
      }
      let ids = getLog(s, 'HEAD', all)
      if (limit) ids = ids.slice(0, limit)
      if (!ids.length) return { state: s, lines: [muted('No commits yet.')] }
      const lines: Line[] = []
      for (const id of ids) {
        const c = s.commits[id]
        const deco = decorations(s, id)
        if (oneline) {
          lines.push({
            text: '',
            parts: [
              { text: graph ? '* ' : '', tone: 'muted' },
              { text: c.id, tone: 'accent' },
              { text: deco.length ? ` (${deco.join(', ')})` : '', tone: 'success' },
              { text: ` ${c.message}`, tone: 'default' },
            ],
          })
        } else {
          lines.push({
            text: '',
            parts: [
              { text: graph ? '* ' : '', tone: 'muted' },
              { text: `commit ${c.id}`, tone: 'bold' },
              { text: deco.length ? ` (${deco.join(', ')})` : '', tone: 'success' },
            ],
          })
          lines.push(muted(`Author: ${c.author} <${c.author === 'you' ? s.user.email : 'team@example.com'}>`))
          lines.push(muted(`Date:   ${new Date(c.time).toUTCString()}`))
          lines.push(blank())
          lines.push({ text: `    ${c.message}` })
          lines.push(blank())
        }
      }
      return { state: s, lines }
    }

    case 'diff': {
      const staged = args.includes('--staged') || args.includes('--cached')
      const stat = args.includes('--stat')
      const pathFilter = args.find((a) => !a.startsWith('-'))
      const headFiles = headCommit(s)?.files ?? {}
      const before = staged ? headFiles : s.index
      const after = staged ? s.index : s.files
      let diffs = diffTrees(before, after)
      if (pathFilter) diffs = diffs.filter((d) => d.path === pathFilter || d.path.startsWith(pathFilter + '/'))
      if (!diffs.length) return { state: s, lines: [muted(staged ? 'No staged changes.' : 'No unstaged changes.')] }
      if (stat) {
        return {
          state: s,
          lines: [
            ...diffs.map((d) => ({
              text: `${d.path} | ${d.additions + d.deletions} ${'+'.repeat(Math.min(d.additions, 6))}${'-'.repeat(Math.min(d.deletions, 6))}`,
            })),
            muted(`${diffs.length} file(s) changed`),
          ],
        }
      }
      const lines: Line[] = []
      for (const d of diffs) {
        for (const l of d.lines) {
          const tone: Tone =
            l.type === 'add' ? 'success' : l.type === 'del' ? 'error' : l.type === 'hunk' ? 'accent' : 'muted'
          lines.push({ text: l.text, tone })
        }
      }
      return { state: s, lines }
    }

    case 'branch': {
      const del = args.includes('-d') || args.includes('-D')
      const force = args.includes('-D')
      const showAll = args.includes('-a') || args.includes('--all') || args.includes('-r')
      const name = args.find((a) => !a.startsWith('-'))
      if (del) {
        if (!name) return { state: base, lines: [err('fatal: branch name required')] }
        if (!(name in s.branches)) return { state: base, lines: [err(`error: branch '${name}' not found.`)] }
        if (currentBranch(s) === name) {
          return { state: base, lines: [err(`error: Cannot delete branch '${name}' checked out at /home/you/${s.name}`)] }
        }
        const tip = s.branches[name]
        const headId = headCommitId(s)
        if (!force && tip && headId && !isAncestor(s, tip, headId)) {
          return {
            state: base,
            lines: [
              err(`error: The branch '${name}' is not fully merged.`),
              muted(`hint: If you are sure you want to delete it, run 'git branch -D ${name}'.`),
            ],
          }
        }
        delete s.branches[name]
        return { state: s, lines: [ok(`Deleted branch ${name} (was ${tip || 'unborn'}).`)] }
      }
      if (name) {
        if (name in s.branches) return { state: base, lines: [err(`fatal: a branch named '${name}' already exists`)] }
        s.branches[name] = headCommitId(s) ?? ''
        return {
          state: s,
          lines: [
            muted(`Created branch '${name}' at ${headCommitId(s) ?? 'the start of the repo'}.`),
            muted(`Switch to it with: git switch ${name}`),
          ],
        }
      }
      const lines: Line[] = []
      if (!Object.keys(s.branches).length) return { state: s, lines: [muted('No branches yet — make your first commit.')] }
      for (const b of getBranches(s)) {
        const c = b.tip ? s.commits[b.tip] : null
        lines.push({
          text: '',
          parts: [
            { text: b.current ? '* ' : '  ', tone: 'success' },
            { text: b.name, tone: b.current ? 'success' : 'default' },
            { text: c ? `  ${c.id} ${c.message}` : '  (no commits yet)', tone: 'muted' },
          ],
        })
      }
      if (showAll && s.remote) {
        for (const [name, tip] of Object.entries(s.remote.branches)) {
          lines.push({
            text: '',
            parts: [
              { text: '  remotes/origin/', tone: 'muted' },
              { text: `${name}  ${tip}`, tone: 'muted' },
            ],
          })
        }
      }
      return { state: s, lines }
    }

    case 'checkout':
    case 'switch': {
      const create = args.includes('-b') || args.includes('-c')
      const force = args.includes('-f') || args.includes('--force')
      const positional = args.filter((a) => !a.startsWith('-'))
      const target = create ? positional[0] : positional[0]
      if (!target) {
        return { state: base, lines: [err('fatal: missing branch name'), muted('Try `git switch main` or `git switch -c feature/hello`.')] }
      }
      if (create) {
        if (target in s.branches) return { state: base, lines: [err(`fatal: a branch named '${target}' already exists`)] }
        s.branches[target] = headCommitId(s) ?? ''
        s.head = { type: 'branch', name: target }
        return { state: s, lines: [ok(`Switched to a new branch '${target}'`)] }
      }
      const st = getStatus(s)
      if (!force && (st.staged.length || st.unstaged.length)) {
        return {
          state: base,
          lines: [
            err('error: Your local changes to the following files would be overwritten by checkout:'),
            ...st.staged.map((c) => warn(`        ${c.path}`)),
            ...st.unstaged.map((c) => warn(`        ${c.path}`)),
            err('Please commit your changes or stash them before you switch branches.'),
            muted('Aborting'),
          ],
        }
      }
      if (target in s.branches) {
        const tip = s.branches[target]
        const targetFiles = tip ? s.commits[tip]?.files ?? {} : {}
        const oldHead = headCommit(s)?.files ?? {}
        const untracked = Object.keys(s.files).filter((p) => !(p in s.index) && !(p in oldHead))
        const nextFiles = { ...targetFiles }
        for (const p of untracked) if (!(p in targetFiles)) nextFiles[p] = s.files[p]
        s.files = nextFiles
        s.index = { ...targetFiles }
        s.head = { type: 'branch', name: target }
        const lines: Line[] = [ok(`Switched to branch '${target}'`)]
        if (!tip) lines.push(muted('This branch has no commits yet.'))
        return { state: s, lines }
      }
      const id = resolveRef(s, target)
      if (!id) {
        return { state: base, lines: [err(`error: pathspec '${target}' did not match any file(s) known to git`)] }
      }
      const targetFiles = s.commits[id].files
      s.files = { ...targetFiles }
      s.index = { ...targetFiles }
      s.head = { type: 'detached', id }
      return {
        state: s,
        lines: [
          warn(`Note: switching to '${target}'.`),
          blank(),
          warn("You are in 'detached HEAD' state. You can look around, but new commits won't belong to a branch."),
          muted(`HEAD is now at ${id} ${s.commits[id].message}`),
        ],
      }
    }

    case 'merge': {
      if (args.includes('--abort')) {
        if (!s.conflict) return { state: base, lines: [err('fatal: There is no merge to abort.')] }
        s.files = { ...s.conflict.oursFiles }
        s.index = { ...s.conflict.oursIndex }
        s.conflict = null
        return { state: s, lines: [ok('Merge aborted — your files are back to where they were.')] }
      }
      const targetName = args.find((a) => !a.startsWith('-'))
      if (!targetName) return { state: base, lines: [err('fatal: You must specify a branch to merge.')] }
      if (s.conflict) return { state: base, lines: [err('error: Merging is not possible because you have unmerged files.')] }
      const st = getStatus(s)
      if (st.staged.length || st.unstaged.length) {
        return {
          state: base,
          lines: [
            err('error: Your local changes would be overwritten by merge.'),
            muted('Commit or stash them first.'),
          ],
        }
      }
      const targetId = resolveRef(s, targetName)
      if (!targetId) return { state: base, lines: [err(`merge: ${targetName} - not something we can merge`)] }
      if (!headCommitId(s)) return { state: base, lines: [err('fatal: You have not made any commits yet.')] }
      const mIdx = args.indexOf('-m')
      const message = mIdx !== -1 ? args[mIdx + 1] : undefined
      const lines = performMerge(s, targetId, targetName, message)
      return { state: s, lines }
    }

    case 'remote': {
      const sub = args[0]
      if (!sub || sub === '-v' || sub === '--verbose') {
        if (!s.remote) return { state: s, lines: [muted('No remotes configured yet. Add one with `git remote add origin <url>`.')] }
        return {
          state: s,
          lines: [
            { text: `${s.remote.name}\t${s.remote.url} (fetch)`, tone: 'default' },
            { text: `${s.remote.name}\t${s.remote.url} (push)`, tone: 'default' },
          ],
        }
      }
      if (sub === 'add') {
        const name = args[1]
        const url = args[2]
        if (!name || !url) return { state: base, lines: [err('usage: git remote add <name> <url>')] }
        if (s.remote && s.remote.name === name) {
          return { state: base, lines: [err(`error: remote ${name} already exists.`)] }
        }
        s.remote = { name, url, branches: s.remote?.branches ?? {} }
        return { state: s, lines: [muted(`Added remote '${name}' -> ${url}`)] }
      }
      if (sub === 'remove' || sub === 'rm') {
        if (!s.remote || s.remote.name !== args[1]) return { state: base, lines: [err(`error: No such remote: '${args[1]}'`)] }
        s.remote = null
        s.tracking = {}
        return { state: s, lines: [ok(`Removed remote '${args[1]}'.`)] }
      }
      if (sub === 'set-url') {
        if (!s.remote) return { state: base, lines: [err('error: No such remote')] }
        s.remote.url = args[2] ?? s.remote.url
        return { state: s, lines: [muted(`Updated origin -> ${s.remote.url}`)] }
      }
      return { state: base, lines: [err(`git: 'remote ${sub}' is not a git command.`)] }
    }

    case 'push': {
      if (!s.remote) {
        return { state: base, lines: [err('fatal: No configured push destination.'), muted('Add one: git remote add origin <url>')] }
      }
      const branch = currentBranch(s)
      if (!branch) return { state: base, lines: [err('fatal: You are not currently on a branch.')] }
      const headId = headCommitId(s)
      if (!headId) return { state: base, lines: [err('error: src refspec does not match any — make a commit first.')] }
      const remoteTip = s.remote.branches[branch]
      if (remoteTip === headId) {
        return { state: s, lines: [ok('Everything up-to-date')] }
      }
      if (remoteTip && !isAncestor(s, remoteTip, headId)) {
        return {
          state: base,
          lines: [
            err(` ! [rejected]        ${branch} -> ${branch} (non-fast-forward)`),
            err(`error: failed to push some refs to '${s.remote.url}'`),
            muted('hint: Updates were rejected because the remote contains work that you do not'),
            muted('hint: have locally. Integrate the remote changes (e.g. git pull ...) before pushing again.'),
          ],
        }
      }
      const newCommits = ancestors(s, headId).size - (remoteTip ? ancestors(s, remoteTip).size : 0)
      s.remote.branches[branch] = headId
      s.tracking[`origin/${branch}`] = headId
      const lines: Line[] = [
        muted('Enumerating objects: 5, done.'),
        muted('Counting objects: 100% (5/5), done.'),
        muted('Writing objects: 100% (3/3), 804 bytes | 804.00 KiB/s, done.'),
        muted('Total 3 (delta 0), reused 0 (delta 0), pack-reused 0'),
        { text: `To ${s.remote.url}` },
      ]
      if (remoteTip) {
        lines.push(ok(`   ${remoteTip}..${headId}  ${branch} -> ${branch}`))
      } else {
        lines.push(ok(` * [new branch]      ${branch} -> ${branch}`))
      }
      if (args.includes('-u') || args.includes('--set-upstream')) {
        lines.push(muted(`branch '${branch}' set up to track 'origin/${branch}'.`))
      }
      lines.push(muted(`${newCommits} commit${newCommits === 1 ? '' : 's'} now live on GitHub.`))
      return { state: s, lines }
    }

    case 'fetch': {
      if (!s.remote) return { state: base, lines: [err('fatal: No remote repository specified.')] }
      const lines: Line[] = []
      let changed = false
      for (const [name, tip] of Object.entries(s.remote.branches)) {
        const key = `origin/${name}`
        if (s.tracking[key] !== tip) {
          changed = true
          lines.push(muted(` * [updated]         ${name} -> ${key}`))
          s.tracking[key] = tip
        }
      }
      if (!lines.length && !changed) return { state: s, lines: [muted('Already up to date.')] }
      return {
        state: s,
        lines: [
          muted(`From ${s.remote.url}`),
          ...lines,
          blank(),
          muted('Fetched updates — your local branches are untouched. Merge them with `git pull`.'),
        ],
      }
    }

    case 'pull': {
      if (!s.remote) return { state: base, lines: [err('fatal: No remote repository specified.')] }
      const branch = currentBranch(s)
      if (!branch) return { state: base, lines: [err('fatal: You are not currently on a branch.')] }
      const remoteTip = s.remote.branches[branch]
      if (!remoteTip) {
        return {
          state: base,
          lines: [
            err(`There is no tracking information for the current branch.`),
            muted(`hint: push it first with 'git push -u origin ${branch}'.`),
          ],
        }
      }
      const st = getStatus(s)
      if (st.staged.length || st.unstaged.length) {
        return {
          state: base,
          lines: [err('error: Your local changes would be overwritten by merge.'), muted('Commit or stash them first.')],
        }
      }
      const lines: Line[] = [muted(`From ${s.remote.url}`)]
      if (s.tracking[`origin/${branch}`] !== remoteTip) {
        lines.push(muted(` * [updated]         ${branch} -> origin/${branch}`))
        s.tracking[`origin/${branch}`] = remoteTip
      }
      const headId = headCommitId(s)
      if (!headId) {
        s.branches[branch] = remoteTip
        s.files = { ...s.commits[remoteTip].files }
        s.index = { ...s.commits[remoteTip].files }
        return { state: s, lines: [...lines, ok(`Fast-forward — ${branch} is now at ${remoteTip}.`)] }
      }
      const mergeLines = performMerge(s, remoteTip, `origin/${branch}`, `Merge branch '${branch}' of ${s.remote.url}`)
      s.tracking[`origin/${branch}`] = remoteTip
      return { state: s, lines: [...lines, ...mergeLines] }
    }

    case 'stash': {
      const sub = args[0] ?? 'push'
      if (sub === 'list') {
        if (!s.stash.length) return { state: s, lines: [muted('No stash entries found.')] }
        return {
          state: s,
          lines: s.stash.map((entry, i) => ({
            text: `stash@{${i}}: ${entry.message}`,
            tone: 'default',
          })),
        }
      }
      if (sub === 'pop' || sub === 'apply') {
        if (!s.stash.length) return { state: base, lines: [err('No stash entries found.')] }
        const entry = s.stash[0]
        s.files = { ...entry.files }
        s.index = { ...entry.index }
        if (sub === 'pop') s.stash.shift()
        return {
          state: s,
          lines: [
            ok(`Restored ${entry.message}`),
            muted('Your changes are back in the working tree.'),
          ],
        }
      }
      if (sub === 'drop') {
        if (!s.stash.length) return { state: base, lines: [err('No stash entries found.')] }
        const entry = s.stash.shift()!
        return { state: s, lines: [ok(`Dropped ${entry.message}`)] }
      }
      if (sub === 'clear') {
        s.stash = []
        return { state: s, lines: [ok('Cleared the stash.')] }
      }
      const st = getStatus(s)
      if (st.clean) return { state: base, lines: [muted('No local changes to save.')] }
      const mIdx = args.indexOf('-m')
      const label = mIdx !== -1 ? args[mIdx + 1] : undefined
      const headId = headCommitId(s)
      const entry: StashEntry = {
        message: label
          ? `On ${currentBranch(s) ?? 'HEAD'}: ${label}`
          : `WIP on ${currentBranch(s) ?? 'HEAD'}: ${headId ?? 'no commits'} ${headId ? s.commits[headId].message : ''}`,
        files: { ...s.files },
        index: { ...s.index },
        branch: currentBranch(s) ?? 'HEAD',
      }
      s.stash.unshift(entry)
      const headFiles = headCommit(s)?.files ?? {}
      s.files = { ...headFiles }
      s.index = { ...headFiles }
      return {
        state: s,
        lines: [
          muted(`Saved working directory and index state ${entry.message.trim()}`),
          ok('Working tree is clean again. Run `git stash pop` to bring your changes back.'),
        ],
      }
    }

    case 'reset': {
      const soft = args.includes('--soft')
      const hard = args.includes('--hard')
      const mixed = args.includes('--mixed') || (!soft && !hard)
      const ref = args.find((a) => !a.startsWith('-')) ?? 'HEAD'
      const targetId = resolveRef(s, ref)
      if (!targetId) return { state: base, lines: [err(`fatal: ambiguous argument '${ref}': unknown revision`)] }
      const target = s.commits[targetId]
      if (s.head.type === 'branch') s.branches[s.head.name] = targetId
      else s.head = { type: 'detached', id: targetId }
      if (hard) {
        s.files = { ...target.files }
        s.index = { ...target.files }
      } else if (mixed) {
        s.index = { ...target.files }
      }
      s.conflict = null
      const lines: Line[] = [ok(`HEAD is now at ${targetId} ${target.message}`)]
      if (hard) lines.push(warn('--hard threw away every uncommitted change. (This one is permanent.)'))
      if (mixed) lines.push(muted('--mixed moved the branch and unstaged everything. Your files are still on disk.'))
      if (soft) lines.push(muted('--soft moved the branch only. Your changes are still staged.'))
      return { state: s, lines }
    }

    case 'revert': {
      const ref = args.find((a) => !a.startsWith('-'))
      if (!ref) return { state: base, lines: [err('fatal: You must specify a commit to revert.')] }
      const id = resolveRef(s, ref)
      if (!id) return { state: base, lines: [err(`fatal: bad revision '${ref}'`)] }
      const target = s.commits[id]
      if (target.parents.length > 1) {
        return { state: base, lines: [err('error: Reverting a merge commit needs -m. Try a normal commit for now.')] }
      }
      const parent = target.parents[0] ? s.commits[target.parents[0]] : null
      const parentFiles = parent?.files ?? {}
      const nextFiles = { ...s.files }
      for (const path of new Set([...Object.keys(target.files), ...Object.keys(parentFiles)])) {
        if (target.files[path] === parentFiles[path]) continue
        if (path in parentFiles) nextFiles[path] = parentFiles[path]
        else delete nextFiles[path]
      }
      const message = `Revert "${target.message}"`
      const headId = headCommitId(s)
      const commit = makeCommit(s, {
        message,
        parents: headId ? [headId] : [],
        files: nextFiles,
      })
      if (s.head.type === 'branch') s.branches[s.head.name] = commit.id
      else s.head = { type: 'detached', id: commit.id }
      s.files = { ...nextFiles }
      s.index = { ...nextFiles }
      return {
        state: s,
        lines: [
          ok(`[${currentBranch(s) ?? 'detached HEAD'} ${commit.id}] ${message}`),
          muted('Revert creates a new commit that undoes the old one — history stays intact.'),
        ],
      }
    }

    case 'rebase': {
      const ref = args.find((a) => !a.startsWith('-'))
      if (!ref) return { state: base, lines: [err('fatal: You must specify a branch to rebase onto.')] }
      if (!currentBranch(s)) return { state: base, lines: [err('fatal: You are not currently on a branch.')] }
      const st = getStatus(s)
      if (st.staged.length || st.unstaged.length) return { state: base, lines: [err('error: cannot rebase: You have unstaged changes.')] }
      const targetId = resolveRef(s, ref)
      if (!targetId) return { state: base, lines: [err(`fatal: invalid upstream '${ref}'`)] }
      const headId = headCommitId(s)
      if (!headId) return { state: base, lines: [err('fatal: no commits to rebase.')] }
      const forkPoint = mergeBase(s, headId, targetId)
      if (forkPoint === targetId) {
        return { state: s, lines: [ok(`Current branch ${currentBranch(s)} is up to date.`)] }
      }
      const baseAnc = forkPoint ? ancestors(s, forkPoint) : new Set<string>()
      const toReplay = getLog(s, 'HEAD')
        .filter((id) => !baseAnc.has(id))
        .reverse()
      if (!toReplay.length) return { state: s, lines: [ok(`Current branch ${currentBranch(s)} is up to date.`)] }
      let parent = targetId
      for (const id of toReplay) {
        const original = s.commits[id]
        const replayed = makeCommit(s, {
          message: original.message,
          parents: [parent],
          files: { ...original.files },
          author: original.author,
        })
        parent = replayed.id
      }
      const branch = currentBranch(s)!
      s.branches[branch] = parent
      s.files = { ...s.commits[parent].files }
      s.index = { ...s.commits[parent].files }
      return {
        state: s,
        lines: [
          ok(`Successfully rebased and updated refs/heads/${branch}.`),
          muted(`Replayed ${toReplay.length} commit${toReplay.length === 1 ? '' : 's'} on top of ${ref} — now the history is one straight line.`),
        ],
      }
    }

    case 'config': {
      const global = args.includes('--global')
      const list = args.includes('--list') || args.includes('-l')
      const positional = args.filter((a) => !a.startsWith('-'))
      if (list) {
        return {
          state: s,
          lines: [
            { text: `user.name=${s.user.name}` },
            { text: `user.email=${s.user.email}` },
          ],
        }
      }
      const key = positional[0]
      const value = positional[1]
      if (!key) return { state: base, lines: [err('usage: git config [--global] <key> <value>')] }
      if (!value && !global) {
        const current = key === 'user.name' ? s.user.name : key === 'user.email' ? s.user.email : undefined
        return { state: s, lines: current ? [{ text: current }] : [err(`error: key does not contain a section: ${key}`)] }
      }
      if (key === 'user.name') s.user.name = value ?? s.user.name
      else if (key === 'user.email') s.user.email = value ?? s.user.email
      else return { state: base, lines: [err(`error: key does not contain a section: ${key}`)] }
      return {
        state: s,
        lines: [muted(`Set ${key} = ${value}`), muted('This is the name attached to every commit you make.')],
      }
    }

    case 'restore': {
      const staged = args.includes('--staged')
      const path = args.find((a) => !a.startsWith('-'))
      if (!path) return { state: base, lines: [err('fatal: you must specify path(s) to restore')] }
      if (staged) {
        const headFiles = headCommit(s)?.files ?? {}
        if (path in headFiles) s.index[path] = headFiles[path]
        else delete s.index[path]
        return { state: s, lines: [muted(`Unstaged ${path}.`)] }
      }
      if (path in s.index) s.files[path] = s.index[path]
      else if (headCommit(s)?.files[path] !== undefined) s.files[path] = headCommit(s)!.files[path]
      else delete s.files[path]
      return { state: s, lines: [muted(`Restored ${path} from the index.`)] }
    }

    case 'rm': {
      const cached = args.includes('--cached')
      const path = args.find((a) => !a.startsWith('-'))
      if (!path) return { state: base, lines: [err('fatal: pathspec required')] }
      const s2 = s
      if (cached) {
        delete s2.index[path]
        return { state: s2, lines: [muted(`Removed ${path} from the index (file kept on disk).`)] }
      }
      delete s2.files[path]
      delete s2.index[path]
      return { state: s2, lines: [ok(`rm '${path}'`)] }
    }

    default:
      return {
        state: base,
        lines: [
          err(`git: '${cmd}' is not a git command. See 'git --help'.`),
          muted('This simulator supports the commands in the cheat sheet. Type `help`.'),
        ],
      }
  }
}

/* --------------------------- merge internals --------------------------- */

function performMerge(s: RepoState, targetId: string, label: string, message?: string): Line[] {
  const headId = headCommitId(s)!
  const headFiles = s.commits[headId]?.files ?? {}
  const targetCommit = s.commits[targetId]
  if (targetId === headId || isAncestor(s, targetId, headId)) {
    return [ok('Already up to date.')]
  }
  if (isAncestor(s, headId, targetId)) {
    const summary = diffSummary(headFiles, targetCommit.files)
    if (s.head.type === 'branch') s.branches[s.head.name] = targetId
    else s.head = { type: 'detached', id: targetId }
    s.files = { ...targetCommit.files }
    s.index = { ...targetCommit.files }
    return [
      { text: `Updating ${headId}..${targetId}`, tone: 'default' },
      ok('Fast-forward'),
      ...summaryLines(summary),
      muted('Fast-forward: the branch pointer simply slid forward. No merge commit needed.'),
    ]
  }

  const baseId = mergeBase(s, headId, targetId)
  const baseFiles = baseId ? s.commits[baseId].files : {}
  const oursIndex = { ...s.index }
  const theirs = targetCommit.files
  const merged: Record<string, string> = {}
  const conflicts: string[] = []
  const autoMerged: string[] = []

  for (const path of new Set([...Object.keys(headFiles), ...Object.keys(theirs), ...Object.keys(baseFiles)])) {
    const b = baseFiles[path]
    const o = headFiles[path]
    const t = theirs[path]
    if (o === t) {
      if (o !== undefined) merged[path] = o
      continue
    }
    if (o === b) {
      if (t !== undefined) merged[path] = t
      autoMerged.push(path)
      continue
    }
    if (t === b) {
      if (o !== undefined) merged[path] = o
      continue
    }
    const oursText = o ?? ''
    const theirsText = t ?? ''
    merged[path] = `<<<<<<< HEAD\n${oursText}${oursText && !oursText.endsWith('\n') ? '\n' : ''}=======\n${theirsText}${
      theirsText && !theirsText.endsWith('\n') ? '\n' : ''
    }>>>>>>> ${label}\n`
    conflicts.push(path)
  }

  const summary = diffSummary(headFiles, merged)
  const lines: Line[] = []
  for (const path of autoMerged) lines.push(muted(`Auto-merging ${path}`))

  if (conflicts.length) {
    for (const path of conflicts) {
      lines.push(warn(`CONFLICT (content): Merge conflict in ${path}`))
    }
    s.files = merged
    s.index = { ...merged }
    s.conflict = {
      paths: conflicts,
      mergeHead: targetId,
      label,
      message: message ?? `Merge branch '${label}'`,
      oursFiles: { ...headFiles },
      oursIndex,
    }
    return [
      ...lines,
      err('Automatic merge failed; fix conflicts and then commit the result.'),
      muted('Open the file, remove the <<<<<<< markers, then `git add <file>` and `git commit`.'),
    ]
  }

  const commit = makeCommit(s, {
    message: message ?? `Merge branch '${label}'`,
    parents: [headId, targetId],
    files: merged,
  })
  if (s.head.type === 'branch') s.branches[s.head.name] = commit.id
  else s.head = { type: 'detached', id: commit.id }
  s.files = { ...merged }
  s.index = { ...merged }
  return [
    ...lines,
    ok(`Merge made by the 'ort' strategy.`),
    ...summaryLines(summary),
    muted(`${commit.id} is a merge commit — it joins two histories. See the graph.`),
  ]
}

function summaryLines(summary: { files: number; additions: number; deletions: number }): Line[] {
  if (!summary.files) return []
  return [
    muted(
      ` ${summary.files} file${summary.files === 1 ? '' : 's'} changed, ${summary.additions} insertion${
        summary.additions === 1 ? '' : 's'
      }(+), ${summary.deletions} deletion${summary.deletions === 1 ? '' : 's'}(-)`,
    ),
  ]
}

/* ----------------------------- status text ----------------------------- */

function statusLines(s: RepoState, short: boolean): Line[] {
  const st = getStatus(s)
  if (short) {
    const lines: Line[] = []
    for (const c of st.staged) {
      const letter = c.kind === 'added' ? 'A' : c.kind === 'deleted' ? 'D' : 'M'
      lines.push({ text: `${letter}  ${c.path}`, tone: 'success' })
    }
    for (const c of st.unstaged) {
      const letter = c.kind === 'deleted' ? 'D' : 'M'
      lines.push({ text: ` ${letter} ${c.path}`, tone: 'warn' })
    }
    for (const p of st.untracked) lines.push({ text: `?? ${p}`, tone: 'error' })
    for (const p of st.conflicted) lines.push({ text: `UU ${p}`, tone: 'error' })
    if (!lines.length) lines.push(muted('clean'))
    return lines
  }

  const lines: Line[] = []
  if (st.detached) {
    lines.push(warn('HEAD detached at ' + (headCommitId(s) ?? '?')))
  } else {
    lines.push({ text: `On branch ${st.branch ?? 'main'}`, tone: 'bold' })
  }

  if (st.unborn) {
    lines.push(blank())
    lines.push(muted('No commits yet'))
  } else if (st.upstream) {
    if (st.ahead && st.behind) {
      lines.push(
        warn(
          `Your branch and '${st.upstream}' have diverged, and have ${st.ahead} and ${st.behind} different commits each, respectively.`,
        ),
      )
      lines.push(muted('  (use "git pull" to merge the remote branch into yours)'))
    } else if (st.ahead) {
      lines.push(warn(`Your branch is ahead of '${st.upstream}' by ${st.ahead} commit${st.ahead === 1 ? '' : 's'}.`))
      lines.push(muted('  (use "git push" to publish your local commits)'))
    } else if (st.behind) {
      lines.push(warn(`Your branch is behind '${st.upstream}' by ${st.behind} commit${st.behind === 1 ? '' : 's'}, and can be fast-forwarded.`))
      lines.push(muted('  (use "git pull" to update your local branch)'))
    } else {
      lines.push(muted(`Your branch is up to date with '${st.upstream}'.`))
    }
  }

  if (st.merging) {
    lines.push(blank())
    lines.push(err('You have unmerged paths.'))
    lines.push(muted('  (fix conflicts and run "git commit")'))
    lines.push(muted('  (use "git merge --abort" to abort the merge)'))
  }

  if (st.staged.length) {
    lines.push(blank())
    lines.push({ text: 'Changes to be committed:', tone: 'bold' })
    lines.push(muted('  (use "git restore --staged <file>..." to unstage)'))
    for (const c of st.staged) {
      lines.push({
        text: `        ${c.kind === 'added' ? 'new file:  ' : c.kind === 'deleted' ? 'deleted:   ' : 'modified:  '} ${c.path}`,
        tone: c.kind === 'added' ? 'success' : c.kind === 'deleted' ? 'error' : 'warn',
      })
    }
  }

  if (st.unstaged.length) {
    lines.push(blank())
    lines.push({ text: 'Changes not staged for commit:', tone: 'bold' })
    lines.push(muted('  (use "git add <file>..." to update what will be committed)'))
    for (const c of st.unstaged) {
      lines.push({
        text: `        ${c.kind === 'deleted' ? 'deleted:   ' : 'modified:  '} ${c.path}`,
        tone: c.kind === 'deleted' ? 'error' : 'warn',
      })
    }
  }

  if (st.untracked.length) {
    lines.push(blank())
    lines.push({ text: 'Untracked files:', tone: 'bold' })
    lines.push(muted('  (use "git add <file>..." to include in what will be committed)'))
    for (const p of st.untracked) lines.push(err(`        ${p}`))
  }

  if (st.conflicted.length) {
    lines.push(blank())
    lines.push({ text: 'Unmerged paths:', tone: 'bold' })
    lines.push(muted('  (use "git add <file>..." to mark resolution)'))
    for (const p of st.conflicted) lines.push(err(`        both modified:   ${p}`))
  }

  lines.push(blank())
  if (st.clean) {
    lines.push(ok('nothing to commit, working tree clean'))
  } else if (!st.staged.length && st.merging === false) {
    lines.push(muted('no changes added to commit (use "git add" and/or "git commit -a")'))
  } else if (st.merging && !st.conflicted.length) {
    lines.push(ok('All conflicts fixed but you are still merging.'))
    lines.push(muted('  (use "git commit" to conclude merge)'))
  }
  return lines
}

/* ------------------------------- extras ------------------------------- */

export function branchStatus(s: RepoState, branch: string): { ahead: number; behind: number } {
  const tip = s.branches[branch]
  const base = s.branches.main
  if (!tip || !base) return { ahead: 0, behind: 0 }
  const tipAnc = ancestors(s, tip)
  const baseAnc = ancestors(s, base)
  let ahead = 0
  let behind = 0
  for (const id of tipAnc) if (!baseAnc.has(id)) ahead++
  for (const id of baseAnc) if (!tipAnc.has(id)) behind++
  return { ahead, behind }
}

/** Used by the pull-request simulator to render a realistic final graph. */
export function createPrDemoState(): RepoState {
  const s = createRepoState('aurora-notes')
  s.initialized = true
  s.user = { name: 'you', email: 'you@example.com' }
  const base = makeCommit(s, {
    message: 'Initial commit',
    parents: [],
    author: 'Maya Chen',
    files: {
      'README.md': '# Aurora Notes\n\nA tiny notes app for the team.\n',
      'app.ts': "export const app = 'aurora'\n",
    },
  })
  makeCommit(s, {
    message: 'Add README',
    parents: [base.id],
    author: 'Maya Chen',
    files: {
      ...base.files,
      'README.md': '# Aurora Notes\n\nA tiny notes app for the team.\n\n## Getting started\n\nnpm install\n',
    },
  })
  return s
}

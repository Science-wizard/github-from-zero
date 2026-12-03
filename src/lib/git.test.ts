import { describe, expect, it } from 'vitest'
import {
  createRepoState,
  getStatus,
  runCommand,
  runSteps,
  writeWorkingFile,
  type RepoState,
} from './git'

const run = (s: RepoState, cmd: string) => runCommand(s, cmd).state

function seeded(name = 'demo') {
  let s = createRepoState(name)
  s.files['README.md'] = '# Demo\n'
  s = run(s, 'git init')
  s = run(s, 'git add .')
  s = run(s, 'git commit -m "Initial commit"')
  return s
}

describe('git simulator', () => {
  it('initializes, stages and commits', () => {
    let s = createRepoState('demo')
    s.files['README.md'] = '# Demo\n'
    s = run(s, 'git init')
    expect(s.initialized).toBe(true)
    expect(getStatus(s).untracked).toEqual(['README.md'])

    s = run(s, 'git add README.md')
    expect(getStatus(s).staged).toHaveLength(1)
    expect(getStatus(s).clean).toBe(false)

    s = run(s, 'git commit -m "Initial commit"')
    expect(getStatus(s).clean).toBe(true)
    expect(getStatus(s).branch).toBe('main')
    expect(Object.keys(s.commits)).toHaveLength(1)
    expect(s.commandHistory).toContain('git commit -m "Initial commit"')
  })

  it('tracks staged vs unstaged changes separately', () => {
    let s = seeded()
    s = writeWorkingFile(s, 'README.md', '# Demo\n\nmore\n')
    s = writeWorkingFile(s, 'notes.md', 'hi\n')
    let st = getStatus(s)
    expect(st.unstaged.map((c) => c.path)).toEqual(['README.md'])
    expect(st.untracked).toEqual(['notes.md'])
    s = run(s, 'git add README.md')
    st = getStatus(s)
    expect(st.staged.map((c) => c.path)).toEqual(['README.md'])
    expect(st.unstaged).toHaveLength(0)
  })

  it('refuses checkout with uncommitted changes', () => {
    let s = seeded()
    s = run(s, 'git branch feature')
    s = writeWorkingFile(s, 'README.md', 'changed\n')
    const res = runCommand(s, 'git switch feature')
    expect(res.state.head).toEqual({ type: 'branch', name: 'main' })
    expect(res.lines.map((l) => l.text).join('\n')).toContain('would be overwritten')
  })

  it('fast-forwards a merged branch', () => {
    let s = seeded()
    s = run(s, 'git switch -c feature/footer')
    s = writeWorkingFile(s, 'footer.md', 'footer\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "Add footer"')
    s = run(s, 'git switch main')
    s = run(s, 'git merge feature/footer')
    expect(s.branches.main).toBe(s.branches['feature/footer'])
    expect(getStatus(s).clean).toBe(true)
    expect(s.files['footer.md']).toBe('footer\n')
  })

  it('creates a merge commit for diverged branches', () => {
    let s = seeded()
    s = run(s, 'git switch -c feature/pricing')
    s = writeWorkingFile(s, 'pricing.md', 'Pro: $29\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "feature work"')
    s = run(s, 'git switch main')
    s = writeWorkingFile(s, 'README.md', '# Demo\n\nmain work\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "main work"')
    s = run(s, 'git merge feature/pricing')
    const head = s.commits[s.branches.main]
    expect(head.parents).toHaveLength(2)
    expect(getStatus(s).clean).toBe(true)
  })

  it('handles a merge conflict, then resolves it', () => {
    let s = seeded()
    s = run(s, 'git switch -c feature/pricing')
    s = writeWorkingFile(s, 'pricing.md', 'Pro: $29\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "feature price"')
    s = run(s, 'git switch main')
    s = writeWorkingFile(s, 'pricing.md', 'Pro: $24\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "main price"')
    s = run(s, 'git merge feature/pricing')
    expect(s.conflict?.paths).toEqual(['pricing.md'])
    expect(s.files['pricing.md']).toContain('<<<<<<< HEAD')
    expect(getStatus(s).conflicted).toEqual(['pricing.md'])

    s = writeWorkingFile(s, 'pricing.md', 'Pro: $25\n')
    s = run(s, 'git add pricing.md')
    expect(s.conflict?.paths).toEqual([])
    const res = runCommand(s, 'git commit -m "Resolve pricing conflict"')
    s = res.state
    expect(s.conflict).toBeNull()
    expect(s.commits[s.branches.main].parents).toHaveLength(2)
    expect(getStatus(s).clean).toBe(true)
  })

  it('supports stash and pop', () => {
    let s = seeded()
    s = writeWorkingFile(s, 'README.md', 'dirty\n')
    s = run(s, 'git stash')
    expect(s.stash).toHaveLength(1)
    expect(getStatus(s).clean).toBe(true)
    s = run(s, 'git stash pop')
    expect(s.files['README.md']).toBe('dirty\n')
    expect(s.stash).toHaveLength(0)
  })

  it('resets with HEAD~1', () => {
    let s = seeded()
    s = writeWorkingFile(s, 'a.md', 'a\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "second"')
    expect(Object.keys(s.commits)).toHaveLength(2)
    s = run(s, 'git reset --hard HEAD~1')
    expect(Object.keys(s.commits)).toHaveLength(2)
    expect(s.commits[s.branches.main].message).toBe('Initial commit')
    expect(s.files['a.md']).toBeUndefined()
  })

  it('pushes, and rejects a non-fast-forward', () => {
    let s = seeded()
    s = run(s, 'git remote add origin https://example.com/demo.git')
    s = run(s, 'git push -u origin main')
    expect(s.remote?.branches.main).toBe(s.branches.main)

    s = writeWorkingFile(s, 'b.md', 'b\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "local only"')
    // remote gets a different commit
    const remoteTip = s.remote!.branches.main
    s.commits['aaaaaaa'] = {
      id: 'aaaaaaa',
      message: 'remote work',
      parents: [remoteTip],
      author: 'Maya',
      time: Date.now(),
      files: { ...s.commits[remoteTip].files, 'remote.md': 'remote\n' },
    }
    s.order.push('aaaaaaa')
    s.remote!.branches.main = 'aaaaaaa'

    const rejected = runCommand(s, 'git push')
    expect(rejected.lines.some((l) => l.text.includes('non-fast-forward'))).toBe(true)
    s = rejected.state
    s = run(s, 'git pull')
    expect(getStatus(s).behind).toBe(0)
    expect(s.files['remote.md']).toBe('remote\n')
  })

  it('rebases a feature branch onto main', () => {
    let s = seeded()
    s = run(s, 'git switch -c feature')
    s = writeWorkingFile(s, 'feature.md', 'f\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "feature commit"')
    s = run(s, 'git switch main')
    s = writeWorkingFile(s, 'main.md', 'm\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "main commit"')
    s = run(s, 'git switch feature')
    s = run(s, 'git rebase main')
    const head = s.commits[s.branches.feature]
    expect(head.parents).toHaveLength(1)
    expect(head.message).toBe('feature commit')
    expect(s.commits[head.parents[0]].message).toBe('main commit')
  })

  it('reverts a commit without rewriting history', () => {
    let s = seeded()
    s = writeWorkingFile(s, 'bad.md', 'oops\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "bad change"')
    const before = Object.keys(s.commits).length
    s = run(s, 'git revert HEAD')
    expect(Object.keys(s.commits).length).toBe(before + 1)
    expect(s.commits[s.branches.main].message).toContain('Revert')
    expect(s.files['bad.md']).toBeUndefined()
  })

  it('does not credit commands that fail outright', () => {
    let s = createRepoState('demo')
    s.files['README.md'] = '# Demo\n'
    s = run(s, 'git status')
    expect(s.commandHistory).not.toContain('git status')
    s = run(s, 'git init')
    s = run(s, 'git status')
    expect(s.commandHistory).toContain('git status')
  })

  it('credits a conflict-producing merge as a real step', () => {
    let s = seeded()
    s = run(s, 'git switch -c feature/pricing')
    s = writeWorkingFile(s, 'pricing.md', 'Pro: $29\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "feature price"')
    s = run(s, 'git switch main')
    s = writeWorkingFile(s, 'pricing.md', 'Pro: $24\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "main price"')
    s = run(s, 'git merge feature/pricing')
    expect(s.conflict?.paths).toEqual(['pricing.md'])
    expect(s.commandHistory).toContain('git merge feature/pricing')
  })

  it('simulates the teammate flow end to end', () => {
    let s = runSteps(createRepoState('demo'), [
      'git init',
      'echo "# Demo" > README.md',
      'git add .',
      'git commit -m "Initial commit"',
    ])
    s = run(s, 'git remote add origin https://example.com/demo.git')
    s = run(s, 'git push -u origin main')
    s = runSteps(s, ['git switch -c feature/hello'])
    s = writeWorkingFile(s, 'hello.md', 'hello\n')
    s = run(s, 'git add .')
    s = run(s, 'git commit -m "Add hello"')
    s = run(s, 'git push -u origin')
    expect(s.remote?.branches['feature/hello']).toBe(s.branches['feature/hello'])
  })
})

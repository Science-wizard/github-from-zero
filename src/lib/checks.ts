import {
  ancestors,
  getStatus,
  headCommit,
  isAncestor,
  resolveRef,
  currentBranch,
  type RepoState,
} from './git'

export type Check =
  | { type: 'command'; text: string }
  | { type: 'commits'; atLeast: number; branch?: string }
  | { type: 'branchExists'; name: string }
  | { type: 'branchMissing'; name: string }
  | { type: 'remoteBranchExists'; name: string }
  | { type: 'stagedCount'; atLeast: number }
  | { type: 'stagedPath'; path: string }
  | { type: 'clean' }
  | { type: 'fileExists'; path: string }
  | { type: 'fileMissing'; path: string }
  | { type: 'fileContains'; path: string; text: string }
  | { type: 'fileNotContains'; path: string; text: string }
  | { type: 'onBranch'; name: string }
  | { type: 'merged'; branch: string }
  | { type: 'pushed'; branch?: string }
  | { type: 'upstream'; branch?: string }
  | { type: 'commitMessage'; text: string }
  | { type: 'mergeCommit' }
  | { type: 'noMergeCommits' }
  | { type: 'stashCount'; count: number }
  | { type: 'flag'; key: string }

export function checkMet(state: RepoState, check: Check, flags: Record<string, boolean> = {}): boolean {
  const status = getStatus(state)
  switch (check.type) {
    case 'command': {
      const needle = check.text.toLowerCase()
      return state.commandHistory.some((c) => c.toLowerCase().includes(needle))
    }
    case 'commits': {
      if (check.branch) {
        const tip = resolveRef(state, check.branch)
        if (!tip) return false
        return ancestors(state, tip).size >= check.atLeast
      }
      const head = headCommit(state)
      return head ? ancestors(state, head.id).size >= check.atLeast : false
    }
    case 'branchExists':
      return check.name in state.branches
    case 'branchMissing':
      return !(check.name in state.branches)
    case 'remoteBranchExists':
      return Boolean(state.remote?.branches[check.name])
    case 'stagedCount':
      return status.staged.length >= check.atLeast
    case 'stagedPath':
      return status.staged.some((c) => c.path === check.path)
    case 'clean':
      return status.clean
    case 'fileExists':
      return check.path in state.files
    case 'fileMissing':
      return !(check.path in state.files)
    case 'fileContains':
      return (state.files[check.path] ?? '').includes(check.text)
    case 'fileNotContains':
      return !(state.files[check.path] ?? '').includes(check.text)
    case 'onBranch':
      return currentBranch(state) === check.name
    case 'merged': {
      const tip = resolveRef(state, check.branch)
      const head = headCommit(state)
      if (!tip || !head) return false
      return isAncestor(state, tip, head.id)
    }
    case 'pushed': {
      const branch = check.branch ?? currentBranch(state) ?? 'main'
      const local = state.branches[branch]
      return Boolean(local && state.remote?.branches[branch] === local)
    }
    case 'upstream': {
      const branch = check.branch ?? currentBranch(state) ?? 'main'
      return Boolean(state.tracking[`origin/${branch}`])
    }
    case 'commitMessage': {
      const head = headCommit(state)
      if (!head) return false
      return Array.from(ancestors(state, head.id)).some((id) =>
        state.commits[id].message.toLowerCase().includes(check.text.toLowerCase()),
      )
    }
    case 'mergeCommit': {
      const head = headCommit(state)
      return Boolean(head && head.parents.length > 1)
    }
    case 'noMergeCommits': {
      const head = headCommit(state)
      if (!head) return false
      return Array.from(ancestors(state, head.id)).every((id) => state.commits[id].parents.length <= 1)
    }
    case 'stashCount':
      return state.stash.length === check.count
    case 'flag':
      return Boolean(flags[check.key])
    default:
      return false
  }
}

export type Task = {
  label: string
  hint?: string
  check: Check
}

export type TaskResult = Task & { done: boolean }

export function evaluateTasks(state: RepoState, tasks: Task[], flags: Record<string, boolean>): TaskResult[] {
  return tasks.map((task) => ({ ...task, done: checkMet(state, task.check, flags) }))
}

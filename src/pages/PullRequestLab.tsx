import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  CircleDot,
  Clock,
  FileDiff,
  GitBranch,
  GitCommitHorizontal,
  GitMerge,
  GitPullRequest,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Users,
} from 'lucide-react'
import { GitGraph } from '../components/GitGraph'
import { cx } from '../components/ui'
import {
  ancestors,
  resolveRef,
  runSteps,
  writeWorkingFile,
  type RepoState,
} from '../lib/git'
import { diffTrees, type FileDiff as FileDiffType } from '../lib/diff'
import { useProgress } from '../lib/progress'
import { scenarioPullRequest } from '../lib/scenarios'

type Stage = 'draft' | 'open' | 'approved' | 'merged'

function buildPrRepo(): RepoState {
  let s = scenarioPullRequest()
  s = runSteps(s, ['git switch -c feature/empty-state'])
  s = writeWorkingFile(
    s,
    'README.md',
    '# Aurora Notes\n\nA calm place for your notes.\n\n## The empty state\n\nWhen there are no notes yet, show a friendly nudge instead of a blank page.\n',
  )
  s = writeWorkingFile(
    s,
    'notes.ts',
    "export function emptyState() {\n  return 'No notes yet — create your first one.'\n}\n",
  )
  s = runSteps(s, ['git add -A', 'git commit -m "Add a friendly empty state"'])
  s = runSteps(s, ['git push -u origin feature/empty-state', 'git switch main'])
  s = writeWorkingFile(s, 'app.ts', "export const app = 'aurora'\nexport const version = '0.2.0'\n")
  s = runSteps(s, ['git add -A', 'git commit -m "Bump the app version"'])
  return s
}

function mergePr(pr: RepoState): RepoState {
  let s = runSteps(pr, ['git switch main', 'git merge feature/empty-state'])
  s = runSteps(s, ['git push origin main'])
  return s
}

function mergeBase(pr: RepoState): string | null {
  const head = resolveRef(pr, 'feature/empty-state')
  const base = resolveRef(pr, 'main')
  if (!head || !base) return null
  const baseAncestors = ancestors(pr, base)
  const common = Array.from(ancestors(pr, head))
    .filter((id) => baseAncestors.has(id))
    .sort((a, b) => pr.order.indexOf(b) - pr.order.indexOf(a))
  return common[0] ?? null
}

const CHECKS = [
  { name: 'build / test', detail: '48 tests passed' },
  { name: 'lint / types', detail: 'no issues' },
  { name: 'preview / vercel', detail: 'deployed' },
]

function Avatar({ initials, tone = 'mint' }: { initials: string; tone?: 'mint' | 'violet' | 'cyan' }) {
  const bg =
    tone === 'violet'
      ? 'linear-gradient(135deg, #a78bfa, #67e8f9)'
      : tone === 'cyan'
        ? 'linear-gradient(135deg, #67e8f9, #60a5fa)'
        : 'linear-gradient(135deg, #7cf29b, #5eead4)'
  return (
    <span className="gh-avatar" style={{ background: bg }}>
      {initials}
    </span>
  )
}

function DiffView({ diff }: { diff: FileDiffType }) {
  return (
    <div className="gh-box overflow-hidden">
      <div className="gh-box-head flex flex-wrap items-center gap-2">
        <FileDiff size={13} className="text-[#8b949e]" />
        <span className="font-mono text-[11px] text-[#c9d1d9]">{diff.path}</span>
        <span className="gh-label !text-[9px]">{diff.status}</span>
        <span className="ml-auto font-mono text-[10px]">
          <span className="text-[#3fb950]">+{diff.additions}</span>{' '}
          <span className="text-[#f85149]">-{diff.deletions}</span>
        </span>
      </div>
      <div className="gh-diff max-h-[300px] overflow-y-auto">
        {diff.lines.map((line, index) => {
          if (line.type === 'meta') {
            return (
              <div key={index} className="diff-row diff-ctx text-[#6e7681]">
                <span className="px-3 py-0.5">{line.text}</span>
              </div>
            )
          }
          return (
            <div
              key={index}
              className={cx(
                'diff-row',
                line.type === 'add' && 'diff-add',
                line.type === 'del' && 'diff-del',
                line.type === 'hunk' && 'diff-hunk',
                line.type === 'ctx' && 'diff-ctx',
              )}
            >
              <span className="px-3 py-0.5 whitespace-pre">{line.text}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Step({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={cx(
          'grid h-6 w-6 place-items-center rounded-full border font-mono text-[9px]',
          done
            ? 'border-[#7cf29b]/40 bg-[#7cf29b]/15 text-[#7cf29b]'
            : active
              ? 'border-[#67e8f9]/40 bg-[#67e8f9]/12 text-[#67e8f9]'
              : 'border-white/[0.1] bg-white/[0.03] text-[#64748b]',
        )}
      >
        {done ? <Check size={10} /> : n}
      </span>
      <span className={cx('text-[11.5px]', done ? 'text-[#a9b7cb]' : active ? 'text-[#eef6ff]' : 'text-[#64748b]')}>
        {label}
      </span>
    </div>
  )
}

export function PullRequestLab() {
  const { setFlag, progress } = useProgress()
  const [stage, setStage] = useState<Stage>('draft')
  const [tab, setTab] = useState<'conversation' | 'files'>('conversation')
  const [title, setTitle] = useState('Add a friendly empty state for the notes list')
  const [body, setBody] = useState(
    'When the notes list is empty, show a short, friendly prompt instead of a blank page.\n\n- Adds `notes.ts` with the empty-state copy\n- Updates the README with a short section\n- Tested by clearing all notes locally',
  )
  const [reviewNote, setReviewNote] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [showGraph, setShowGraph] = useState(false)

  const pr = useMemo(() => buildPrRepo(), [])
  const merged = useMemo(() => mergePr(pr), [pr])
  const base = useMemo(() => mergeBase(pr), [pr])
  const head = resolveRef(pr, 'feature/empty-state')
  const diffs = useMemo(
    () => (base && head ? diffTrees(pr.commits[base].files, pr.commits[head].files) : []),
    [pr, base, head],
  )
  const additions = diffs.reduce((sum, diff) => sum + diff.additions, 0)
  const deletions = diffs.reduce((sum, diff) => sum + diff.deletions, 0)
  const commitCount = useMemo(() => {
    if (!head || !base) return 0
    const baseAncestors = ancestors(pr, base)
    return Array.from(ancestors(pr, head)).filter((id) => !baseAncestors.has(id)).length
  }, [pr, head, base])

  const stepIndex = stage === 'draft' ? 0 : stage === 'open' ? 1 : 2

  function approve() {
    setStage('approved')
    if (reviewNote.trim()) setReviewComment(reviewNote.trim())
    setReviewNote('')
  }

  function merge() {
    setStage('merged')
    setFlag('pr:merged', true)
  }

  return (
    <div className="mx-auto max-w-[1180px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">github simulator</div>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.8rem)] font-semibold leading-[1.05] tracking-tight">
            Open, review, <span className="text-gradient">merge.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-[#8fa0b6]">
            A pull request is a conversation wrapped around a diff. Open one, read the changes, leave a review, then merge it into main. Same buttons, zero risk.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {progress.flags['pr:merged'] ? (
            <span className="chip chip-mint">
              <CircleCheck size={9} /> merged before
            </span>
          ) : (
            <span className="chip">
              <Sparkles size={9} /> 90 XP in lesson 4.2
            </span>
          )}
          <Link to="/learn/4-2" className="btn btn-ghost btn-sm">
            <ArrowLeft size={12} /> Back to the lesson
          </Link>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
        <Step n={1} label="Open the pull request" active={stepIndex === 0} done={stepIndex > 0} />
        <span className="hidden h-px w-6 bg-white/10 sm:block" />
        <Step n={2} label="Review the diff" active={stepIndex === 1} done={stepIndex > 1} />
        <span className="hidden h-px w-6 bg-white/10 sm:block" />
        <Step n={3} label="Merge into main" active={stepIndex === 2} done={stage === 'merged'} />
        <span className="ml-auto font-mono text-[9px] text-[#586980]">
          {diffs.length} file{diffs.length === 1 ? '' : 's'} · +{additions} −{deletions} · {commitCount} commit{commitCount === 1 ? '' : 's'}
        </span>
      </div>

      <div className="gh-window mt-4">
        <div className="gh-topbar">
          <span className="gh-dot bg-[#ff5f57]" />
          <span className="gh-dot bg-[#febc2e]" />
          <span className="gh-dot bg-[#28c840]" />
          <span className="ml-2 flex items-center gap-1.5 truncate">
            <Lock size={10} /> github.com/you/aurora-notes
            {stage !== 'draft' ? <span className="text-[#c9d1d9]">/pull/42</span> : <span>/compare</span>}
          </span>
        </div>

        <div className="gh-repo-head">
          <div className="flex flex-wrap items-center gap-2 pb-3">
            <span className="text-[#8b949e]">
              <GitBranch size={15} />
            </span>
            <span className="text-[13px] text-[#58a6ff]">you</span>
            <span className="text-[13px] text-[#8b949e]">/</span>
            <span className="text-[13px] font-semibold text-[#f0f6fc]">aurora-notes</span>
            <span className="rounded-full border border-[#30363d] px-1.5 py-0.5 text-[9px] text-[#8b949e]">Public</span>
            <div className="ml-auto flex items-center gap-1.5 font-mono text-[9px] text-[#8b949e]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3fb950]" /> origin connected
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <span className="gh-tab">Code</span>
            <span className="gh-tab">Issues</span>
            <span className={cx('gh-tab', stage !== 'draft' && 'active')}>
              <GitPullRequest size={12} /> Pull requests
              <span className="count">1</span>
            </span>
            <span className="gh-tab">Actions</span>
            <span className="gh-tab">Projects</span>
            <span className="gh-tab">Settings</span>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          {stage === 'draft' ? (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div>
                <div className="gh-banner">
                  <div className="text-[12px] font-semibold text-[#f0f6fc]">
                    <GitBranch size={12} className="mr-1 inline" />
                    feature/empty-state
                    <span className="mx-1.5 font-normal text-[#8b949e]">→</span>
                    main
                  </div>
                  <div className="mt-1 text-[11px] text-[#8b949e]">
                    This branch is {commitCount} commit{commitCount === 1 ? '' : 's'} ahead of main. Able to merge automatically.
                  </div>
                </div>

                <label className="mt-1 block text-[11px] font-medium text-[#c9d1d9]">Title</label>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="mt-1 w-full rounded-md border border-[#30363d] bg-[#0d1117] px-2.5 py-1.5 text-[12px] text-[#f0f6fc] outline-none focus:border-[#58a6ff]"
                />
                <label className="mt-3 block text-[11px] font-medium text-[#c9d1d9]">Description</label>
                <textarea
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  rows={5}
                  className="mt-1 w-full resize-y rounded-md border border-[#30363d] bg-[#0d1117] px-2.5 py-2 font-mono text-[11px] leading-relaxed text-[#c9d1d9] outline-none focus:border-[#58a6ff]"
                />
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    className="gh-btn gh-btn-primary"
                    onClick={() => setStage('open')}
                    disabled={!title.trim()}
                  >
                    <GitPullRequest size={13} /> Create pull request
                  </button>
                  <button className="gh-btn" onClick={() => setTab('files')}>
                    <FileDiff size={13} /> Preview the diff
                  </button>
                  <span className="ml-auto font-mono text-[9px] text-[#8b949e]">
                    base: main ← compare: feature/empty-state
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="gh-box">
                  <div className="gh-box-head">Comparing changes</div>
                  <div className="space-y-2 p-3">
                    {diffs.map((diff) => (
                      <div key={diff.path} className="flex items-center gap-2 font-mono text-[10px]">
                        <FileDiff size={11} className="text-[#8b949e]" />
                        <span className="min-w-0 flex-1 truncate text-[#c9d1d9]">{diff.path}</span>
                        <span className="text-[#3fb950]">+{diff.additions}</span>
                        <span className="text-[#f85149]">−{diff.deletions}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="gh-box">
                  <div className="gh-box-head">Commit</div>
                  <div className="flex items-center gap-2 px-3 py-2.5 text-[10.5px] text-[#c9d1d9]">
                    <GitCommitHorizontal size={12} className="text-[#8b949e]" />
                    Add a friendly empty state
                  </div>
                </div>
                <div className="gh-check !border-0 !px-0">
                  <ShieldCheck size={13} className="text-[#3fb950]" />
                  <span className="text-[#c9d1d9]">All 3 checks passed</span>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start gap-3">
                <span
                  className={cx(
                    'grid h-9 w-9 place-items-center rounded-full',
                    stage === 'merged' ? 'bg-[#8957e5]/15 text-[#a371f7]' : 'bg-[#238636]/15 text-[#3fb950]',
                  )}
                >
                  {stage === 'merged' ? <GitMerge size={17} /> : <GitPullRequest size={17} />}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-[17px] font-semibold leading-snug text-[#f0f6fc]">
                    {title || 'Untitled pull request'}{' '}
                    <span className="font-normal text-[#8b949e]">#42</span>
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#8b949e]">
                    <span
                      className={cx(
                        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-semibold',
                        stage === 'merged' ? 'bg-[#8957e5] text-white' : 'bg-[#238636] text-white',
                      )}
                    >
                      {stage === 'merged' ? <GitMerge size={9} /> : <GitPullRequest size={9} />}
                      {stage === 'merged' ? 'Merged' : 'Open'}
                    </span>
                    <Avatar initials="YO" />
                    <span>
                      <span className="text-[#c9d1d9]">you</span> wants to merge {commitCount} commit{commitCount === 1 ? '' : 's'} into{' '}
                      <code className="rounded bg-[#161b22] px-1 py-0.5 font-mono text-[10px] text-[#58a6ff]">main</code> from{' '}
                      <code className="rounded bg-[#161b22] px-1 py-0.5 font-mono text-[10px] text-[#58a6ff]">feature/empty-state</code>
                    </span>
                  </div>
                </div>
              </div>

              {stage === 'merged' ? (
                <div className="gh-mergebox merged mt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <GitMerge size={15} className="text-[#a371f7]" />
                    <span className="text-[12px] font-semibold text-[#f0f6fc]">Pull request successfully merged and closed</span>
                    <span className="ml-auto font-mono text-[9px] text-[#a371f7]">+90 XP unlocked in the lab</span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#b9c6d8]">
                    The branch was merged into main, origin/main was updated, and the pull request is now closed. In a real repo you could delete the feature branch next.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link to="/learn/4-2" className="gh-btn gh-btn-primary">
                      Finish lesson 4.2 <ArrowRight size={12} />
                    </Link>
                    <button className="gh-btn" onClick={() => setShowGraph((value) => !value)}>
                      <GitBranch size={12} /> {showGraph ? 'Hide' : 'Show'} the merged graph
                    </button>
                  </div>
                </div>
              ) : stage === 'approved' ? (
                <div className="gh-mergebox mt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <CircleCheck size={15} className="text-[#3fb950]" />
                    <span className="text-[12px] font-semibold text-[#f0f6fc]">Changes approved — ready to merge</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#8b949e]">
                    All checks pass and the review is in. Merging creates a merge commit because main has moved on since you branched.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button className="gh-btn gh-btn-primary" onClick={merge}>
                      <GitMerge size={13} /> Merge pull request
                    </button>
                    <button className="gh-btn" onClick={() => setTab('files')}>
                      <FileDiff size={12} /> Re-read the diff
                    </button>
                  </div>
                </div>
              ) : (
                <div className="gh-mergebox review mt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Clock size={14} className="text-[#d29922]" />
                    <span className="text-[12px] font-semibold text-[#f0f6fc]">Review required</span>
                    <span className="ml-auto font-mono text-[9px] text-[#d29922]">1 approval needed</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#8b949e]">
                    Read the files changed, then approve below. Merging stays locked until the review is done.
                  </p>
                </div>
              )}

              {showGraph && stage === 'merged' ? (
                <div className="mt-4">
                  <GitGraph state={merged} compact />
                </div>
              ) : null}

              <div className="mt-4 flex items-center gap-1 border-b border-[#30363d]">
                <button className={cx('gh-tab', tab === 'conversation' && 'active')} onClick={() => setTab('conversation')}>
                  <MessageSquare size={12} /> Conversation
                </button>
                <button className={cx('gh-tab', tab === 'files' && 'active')} onClick={() => setTab('files')}>
                  <FileDiff size={12} /> Files changed
                  <span className="count">{diffs.length}</span>
                </button>
                <span className="ml-auto pr-2 font-mono text-[9px] text-[#6e7681]">
                  +{additions} −{deletions}
                </span>
              </div>

              {tab === 'conversation' ? (
                <div className="mt-4 space-y-3">
                  <div className="gh-comment">
                    <div className="gh-comment-head">
                      <Avatar initials="YO" />
                      <span className="font-medium text-[#c9d1d9]">you</span>
                      <span>commented just now</span>
                      <span className="ml-auto rounded-full border border-[#30363d] px-1.5 py-0.5 text-[8.5px]">Author</span>
                    </div>
                    <div className="whitespace-pre-wrap px-3 py-3 text-[11.5px] leading-relaxed text-[#c9d1d9]">{body}</div>
                  </div>

                  <div className="flex items-center gap-2 px-1 font-mono text-[9px] text-[#6e7681]">
                    <GitBranch size={10} /> you pushed 1 commit to feature/empty-state
                    <span className="ml-auto">2 minutes ago</span>
                  </div>

                  {stage !== 'open' ? (
                    <div className="gh-comment">
                      <div className="gh-comment-head">
                        <Avatar initials="YO" tone="violet" />
                        <span className="font-medium text-[#c9d1d9]">you</span>
                        <span>reviewed just now</span>
                        <span className="ml-auto flex items-center gap-1 text-[#3fb950]">
                          <CircleCheck size={11} /> Approved
                        </span>
                      </div>
                      <div className="px-3 py-3 text-[11.5px] leading-relaxed text-[#c9d1d9]">
                        {reviewComment || 'Small, focused, and easy to read. The empty state copy is warm without being cute. Nice work.'}
                      </div>
                    </div>
                  ) : (
                    <div className="gh-box p-3">
                      <div className="flex items-center gap-2 text-[11px] font-medium text-[#c9d1d9]">
                        <ThumbsUp size={13} className="text-[#58a6ff]" /> Leave a review
                      </div>
                      <textarea
                        value={reviewNote}
                        onChange={(event) => setReviewNote(event.target.value)}
                        rows={3}
                        placeholder="Optional: what did you check? What did you like?"
                        className="mt-2 w-full resize-y rounded-md border border-[#30363d] bg-[#0d1117] px-2.5 py-2 text-[11px] text-[#c9d1d9] outline-none placeholder:text-[#6e7681] focus:border-[#58a6ff]"
                      />
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <button
                          className="gh-btn gh-btn-primary"
                          onClick={approve}
                          title="Approve the pull request"
                        >
                          <Check size={12} /> Approve
                        </button>
                        <button
                          className="gh-btn"
                          onClick={() => {
                            setReviewComment(reviewNote.trim() || 'Looks good to me.')
                            setReviewNote('')
                          }}
                        >
                          <MessageSquare size={12} /> Comment only
                        </button>
                        <span className="ml-auto font-mono text-[9px] text-[#6e7681]">
                          Approving unlocks the merge button
                        </span>
                      </div>
                      {reviewComment ? (
                        <div className="mt-2 rounded-md border border-[#30363d] bg-[#161b22] px-2.5 py-2 text-[10.5px] text-[#8b949e]">
                          <span className="text-[#c9d1d9]">Draft comment:</span> {reviewComment}
                        </div>
                      ) : null}
                    </div>
                  )}

                  {stage === 'merged' ? (
                    <div className="flex items-center gap-2 rounded-md border border-[#8957e5]/40 bg-[#8957e5]/[0.08] px-3 py-2.5 font-mono text-[10px] text-[#c4b5fd]">
                      <GitMerge size={12} /> you merged commit <span className="text-[#eef6ff]">a7f3c21</span> into main
                      <span className="ml-auto">just now</span>
                    </div>
                  ) : null}

                  {reviewComment && stage === 'open' ? (
                    <div className="gh-comment">
                      <div className="gh-comment-head">
                        <Avatar initials="YO" tone="violet" />
                        <span className="font-medium text-[#c9d1d9]">you</span>
                        <span>commented just now</span>
                      </div>
                      <div className="px-3 py-3 text-[11.5px] text-[#c9d1d9]">{reviewComment}</div>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {diffs.map((diff) => (
                    <DiffView key={diff.path} diff={diff} />
                  ))}
                  {stage === 'open' ? (
                    <button className="gh-btn gh-btn-primary" onClick={approve}>
                      <Check size={12} /> Review and approve these changes
                    </button>
                  ) : null}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="card p-4">
          <div className="flex items-center gap-2">
            <Sparkles size={13} className="text-[#7cf29b]" />
            <span className="font-display text-[12.5px] font-semibold text-[#eef6ff]">What you just practised</span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {[
              { title: 'A focused branch', text: 'One feature, one branch, one clear title.' },
              { title: 'A readable diff', text: 'Small additions are easy to review and revert.' },
              { title: 'The review gate', text: 'Approval unlocks merge. main stays healthy.' },
            ].map((item) => (
              <div key={item.title} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5">
                <div className="text-[11px] font-medium text-[#dbe5f1]">{item.title}</div>
                <div className="mt-0.5 text-[10.5px] leading-relaxed text-[#71829a]">{item.text}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#586980]">
            <Users size={10} /> reviewers
          </div>
          <div className="mt-2 space-y-2">
            <div className="flex items-center gap-2">
              <Avatar initials="MC" tone="violet" />
              <span className="text-[11px] text-[#c3cede]">Maya Chen</span>
              <span className="ml-auto font-mono text-[9px] text-[#64748b]">requested</span>
            </div>
            <div className="flex items-center gap-2">
              <Avatar initials="YO" />
              <span className="text-[11px] text-[#c3cede]">you</span>
              <span className={cx('ml-auto font-mono text-[9px]', stage === 'open' ? 'text-[#d29922]' : 'text-[#3fb950]')}>
                {stage === 'open' ? 'pending' : 'approved'}
              </span>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1">
            <span className="gh-label">enhancement</span>
            <span className="gh-label">frontend</span>
            <span className="gh-label">good first issue</span>
          </div>
          <div className="mt-3 border-t border-white/[0.06] pt-2.5">
            {CHECKS.map((check) => (
              <div key={check.name} className="flex items-center gap-2 py-0.5 font-mono text-[9px]">
                <CircleCheck size={10} className="text-[#3fb950]" />
                <span className="text-[#a9b7cb]">{check.name}</span>
                <span className="ml-auto text-[#586980]">{check.detail}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {stage === 'merged' ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[#7cf29b]/25 bg-[#7cf29b]/[0.05] px-4 py-3.5">
          <CircleDot size={14} className="text-[#7cf29b]" />
          <span className="text-[11.5px] text-[#c3cede]">
            The merged flag is set. Head back to lesson 4.2 — its last checklist item is now complete.
          </span>
          <Link to="/learn/4-2" className="btn btn-primary btn-sm ml-auto">
            Finish lesson 4.2 <ArrowRight size={12} />
          </Link>
        </div>
      ) : null}
    </div>
  )
}

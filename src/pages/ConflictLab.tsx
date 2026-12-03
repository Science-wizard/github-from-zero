import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  GitBranch,
  GitMerge,
  RotateCcw,
  Sparkles,
  TerminalSquare,
  Users,
} from 'lucide-react'
import { CodeBlock, cx } from '../components/ui'
import { useProgress } from '../lib/progress'

type Choice = {
  id: string
  label: string
  text: string
  note: string
}

type Conflict = {
  id: string
  title: string
  context: string
  ours: string
  theirs: string
  choices: Choice[]
}

const CONFLICTS: Conflict[] = [
  {
    id: 'price',
    title: 'The Pro plan price',
    context: 'line 4',
    ours: 'Pro: $24',
    theirs: 'Pro: $29',
    choices: [
      {
        id: 'ours',
        label: 'Keep main — $24',
        text: 'Pro: $24',
        note: 'The price finance signed off on last week. Lower churn, lower revenue.',
      },
      {
        id: 'theirs',
        label: 'Take feature/pricing — $29',
        text: 'Pro: $29',
        note: 'The higher price from the feature branch. Better margin, maybe fewer signups.',
      },
      {
        id: 'compromise',
        label: 'Write a compromise — $26',
        text: 'Pro: $26',
        note: 'A conflict resolution does not have to pick a side. You can write a third answer.',
      },
    ],
  },
  {
    id: 'tagline',
    title: 'The pricing tagline',
    context: 'line 8',
    ours: 'Simple pricing for small teams.',
    theirs: 'Simple pricing for every team.',
    choices: [
      {
        id: 'ours',
        label: 'Keep main',
        text: 'Simple pricing for small teams.',
        note: 'Accurate to the current target audience, but narrower.',
      },
      {
        id: 'theirs',
        label: 'Take feature/pricing',
        text: 'Simple pricing for every team.',
        note: 'Broader positioning from the feature branch.',
      },
      {
        id: 'blend',
        label: 'Blend the two',
        text: 'Simple pricing for small teams — and every team after that.',
        note: 'Keep the specificity of main, add the ambition of the branch.',
      },
    ],
  },
]

function FilePreview({
  choices,
  resolved,
}: {
  choices: Record<string, string>
  resolved: boolean
}) {
  type Row = { text: string; className?: string; muted?: boolean }

  const rows: Row[] = [
    { text: '# Pricing', muted: true },
    { text: '\u00a0', muted: true },
    { text: 'Starter: $9' },
  ]

  for (const [index, conflict] of CONFLICTS.entries()) {
    if (index > 0) rows.push({ text: '\u00a0', muted: true })
    const picked = conflict.choices.find((choice) => choice.id === choices[conflict.id])
    if (picked) {
      rows.push({ text: picked.text, className: 'conflict-ours' })
      continue
    }
    rows.push({ text: '<<<<<<< HEAD', className: 'conflict-marker' })
    rows.push({ text: conflict.ours, className: 'conflict-ours' })
    rows.push({ text: '=======', className: 'conflict-marker' })
    rows.push({ text: conflict.theirs, className: 'conflict-theirs' })
    rows.push({ text: '>>>>>>> feature/pricing', className: 'conflict-marker' })
  }

  rows.push({ text: '\u00a0', muted: true })

  return (
    <div className="conflict-file">
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-3 py-2">
        <span className="font-mono text-[10px] text-[#eef6ff]">pricing.md</span>
        <span className={cx('ml-auto chip !text-[8px]', resolved ? 'chip-mint' : 'chip-rose')}>
          {resolved ? 'resolved' : 'unmerged'}
        </span>
      </div>
      <div className="py-1.5">
        {rows.map((row, index) => (
          <div
            key={`${index}-${row.text}`}
            className={cx('conflict-line flex gap-3 transition-colors', row.className, row.muted && 'text-[#64748b]')}
          >
            <span className="w-5 shrink-0 text-right text-[#586980]">{index + 1}</span>
            <span>{row.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ConflictLab() {
  const { setFlag, progress } = useProgress()
  const [choices, setChoices] = useState<Record<string, string>>({})
  const [committed, setCommitted] = useState(false)
  const doneCount = Object.keys(choices).length
  const allDone = doneCount === CONFLICTS.length

  const resolvedText = useMemo(() => {
    const price = CONFLICTS[0].choices.find((choice) => choice.id === choices.price)
    const tagline = CONFLICTS[1].choices.find((choice) => choice.id === choices.tagline)
    return ['# Pricing', '', 'Starter: $9', price?.text ?? '', '', tagline?.text ?? ''].join('\n')
  }, [choices])

  function choose(conflictId: string, choiceId: string) {
    if (committed) return
    setChoices((prev) => ({ ...prev, [conflictId]: choiceId }))
  }

  function commit() {
    if (!allDone) return
    setCommitted(true)
    setFlag('conflict:resolved', true)
  }

  function reset() {
    setChoices({})
    setCommitted(false)
  }

  return (
    <div className="mx-auto max-w-[1180px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">advanced git · sandbox</div>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.8rem)] font-semibold leading-[1.05] tracking-tight">
            Resolve a <span className="text-gradient">real conflict.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-[#8fa0b6]">
            Two people changed the same lines of <code className="inline-code !text-[11px]">pricing.md</code>. Git stopped the merge and kept both versions. Your job is to decide what the file should say.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={cx('chip', allDone ? 'chip-mint' : 'chip-amber')}>
            <AlertTriangle size={9} /> {committed ? 'resolved' : `${CONFLICTS.length - doneCount} conflict${CONFLICTS.length - doneCount === 1 ? '' : 's'} left`}
          </span>
          <Link to="/learn/5-1" className="btn btn-ghost btn-sm">
            <ArrowLeft size={12} /> Back to 5.1
          </Link>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[#fb7185]/20 bg-[#fb7185]/[0.04] px-4 py-3">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#fb7185]/10 text-[#fb7185]">
          <GitMerge size={15} />
        </span>
        <div className="min-w-0">
          <div className="font-mono text-[10.5px] text-[#f0c4ca]">
            git merge feature/pricing <span className="text-[#8fa0b6]">into</span> main
          </div>
          <div className="text-[10.5px] text-[#8fa0b6]">Automatic merge failed. Fix conflicts and commit the result.</div>
        </div>
        <div className="ml-auto flex items-center gap-1.5 font-mono text-[9px] text-[#8fa0b6]">
          <GitBranch size={9} /> feature/pricing
          <span>→</span>
          <GitBranch size={9} /> main
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#586980]">the file git wrote</span>
            <span className="ml-auto font-mono text-[9px] text-[#586980]">
              <span className="text-[#60a5fa]">blue = main</span> · <span className="text-[#a78bfa]">violet = feature</span>
            </span>
          </div>
          <FilePreview choices={choices} resolved={committed || allDone} />

          <div className="card p-3.5">
            <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#586980]">
              <TerminalSquare size={10} /> after you resolve
            </div>
            <CodeBlock
              code={'git add pricing.md\ngit commit -m "Resolve the pricing conflict"'}
              caption="Staging tells Git the conflict is settled. The commit completes the merge."
            />
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3">
            <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#dbe5f1]">
              <Users size={12} className="text-[#a78bfa]" /> Who decides?
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#8fa0b6]">
              A conflict is a product decision, not a contest. If you are unsure, ask the person who wrote the other side. A two-minute conversation beats guessing.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#586980]">your decisions</span>
            <span className="ml-auto font-mono text-[9px] text-[#586980]">{doneCount}/{CONFLICTS.length} settled</span>
          </div>

          {CONFLICTS.map((conflict, index) => {
            const picked = choices[conflict.id]
            return (
              <div key={conflict.id} className="card p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-md border border-[#fb7185]/25 bg-[#fb7185]/10 font-mono text-[9px] text-[#fb7185]">
                    {index + 1}
                  </span>
                  <span className="font-display text-[13px] font-semibold text-[#eef6ff]">{conflict.title}</span>
                  <span className="font-mono text-[8.5px] text-[#586980]">{conflict.context}</span>
                  {picked ? <CircleCheck size={13} className="ml-auto text-[#7cf29b]" /> : null}
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  <div className="rounded-md border border-[#60a5fa]/20 bg-[#60a5fa]/[0.06] px-2 py-1.5">
                    <div className="font-mono text-[8px] uppercase tracking-wider text-[#60a5fa]">main · ours</div>
                    <div className="mt-0.5 font-mono text-[10px] text-[#bcd9ff]">{conflict.ours}</div>
                  </div>
                  <div className="rounded-md border border-[#a78bfa]/20 bg-[#a78bfa]/[0.06] px-2 py-1.5">
                    <div className="font-mono text-[8px] uppercase tracking-wider text-[#a78bfa]">feature · theirs</div>
                    <div className="mt-0.5 font-mono text-[10px] text-[#dccdff]">{conflict.theirs}</div>
                  </div>
                </div>

                <div className="mt-2 space-y-1.5">
                  {conflict.choices.map((choice) => (
                    <button
                      key={choice.id}
                      className={cx('choice-card', picked === choice.id && 'selected')}
                      onClick={() => choose(conflict.id, choice.id)}
                      disabled={committed}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={cx(
                            'grid h-4 w-4 shrink-0 place-items-center rounded-full border',
                            picked === choice.id ? 'border-[#7cf29b] bg-[#7cf29b]' : 'border-white/20',
                          )}
                        >
                          {picked === choice.id ? <Check size={8} className="text-[#04130a]" /> : null}
                        </span>
                        <span className="text-[11px] font-medium text-[#dbe5f1]">{choice.label}</span>
                      </div>
                      <div className="mt-1 pl-6 font-mono text-[9.5px] text-[#9fb0c4]">{choice.text}</div>
                      <div className="mt-0.5 pl-6 text-[10px] leading-relaxed text-[#71829a]">{choice.note}</div>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}

          {committed ? (
            <div className="rounded-2xl border border-[#7cf29b]/25 bg-[#7cf29b]/[0.06] p-4">
              <div className="flex items-center gap-2">
                <CircleCheck size={15} className="text-[#7cf29b]" />
                <span className="font-display text-[13px] font-semibold text-[#d8ffe4]">Conflict resolved. Merge committed.</span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#a9cdb8]">
                The markers are gone, the file is staged and the merge is complete. This is the exact loop you repeat in real repositories.
              </p>
              <div className="mt-2.5 rounded-lg border border-white/[0.08] bg-[#05080e]/60 p-2.5">
                <div className="font-mono text-[8px] uppercase tracking-widest text-[#586980]">the final file</div>
                <pre className="mt-1 whitespace-pre-wrap font-mono text-[10px] leading-relaxed text-[#c9f7d5]">{resolvedText}</pre>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link to="/learn/5-1" className="btn btn-primary btn-sm">
                  Finish lesson 5.1 <ArrowRight size={12} />
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={reset}>
                  <RotateCcw size={11} /> Try different choices
                </button>
              </div>
            </div>
          ) : (
            <button className="btn btn-primary w-full" onClick={commit} disabled={!allDone}>
              <GitMerge size={13} /> {allDone ? 'Mark resolved & commit the merge' : `Resolve ${CONFLICTS.length - doneCount} more conflict${CONFLICTS.length - doneCount === 1 ? '' : 's'}`}
            </button>
          )}

          <div className="flex items-center gap-2 rounded-xl border border-[#fbbf24]/20 bg-[#fbbf24]/[0.04] px-3 py-2 text-[10.5px] text-[#d9c28a]">
            <Sparkles size={11} className="shrink-0 text-[#fbbf24]" />
            Not ready? <span className="font-mono text-[10px] text-[#fbbf24]">git merge --abort</span> puts everything back exactly as it was.
          </div>

          {progress.flags['conflict:resolved'] ? (
            <div className="text-center font-mono text-[9px] text-[#586980]">
              conflict:resolved flag is set in your progress
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

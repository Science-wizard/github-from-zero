import { useMemo, useState } from 'react'
import { CircleDot, GitCommitHorizontal, GitMerge } from 'lucide-react'
import { decorations, getBranches, getLog, headCommitId, type RepoState } from '../lib/git'
import { diffTrees } from '../lib/diff'
import { cx } from './ui'

const LANE_COLORS = ['#7cf29b', '#a78bfa', '#67e8f9', '#fbbf24', '#fb7185', '#60a5fa', '#f472b6']

type Layout = {
  rows: string[]
  laneOf: Record<string, number>
  laneCount: number
}

function layoutCommits(state: RepoState, ids: string[]): Layout {
  const lanes: Array<string | null> = []
  const laneOf: Record<string, number> = {}
  const oldestFirst = [...ids].sort((a, b) => state.order.indexOf(a) - state.order.indexOf(b))

  for (const id of oldestFirst) {
    const holders = lanes.map((value, lane) => (value === id ? lane : -1)).filter((lane) => lane >= 0)
    let lane = holders[0]
    if (lane === undefined) {
      lane = lanes.indexOf(null)
      if (lane === -1) {
        lane = lanes.length
        lanes.push(null)
      }
    }
    for (const duplicate of holders.slice(1)) lanes[duplicate] = null
    laneOf[id] = lane

    const parents = state.commits[id]?.parents ?? []
    lanes[lane] = parents[0] ?? null
    for (const parent of parents.slice(1)) {
      if (lanes.includes(parent)) continue
      const free = lanes.indexOf(null)
      if (free === -1) lanes.push(parent)
      else lanes[free] = parent
    }
  }

  while (lanes.length > 0 && lanes[lanes.length - 1] === null) lanes.pop()
  const laneCount = Math.max(1, lanes.length)
  return {
    rows: [...ids].sort((a, b) => state.order.indexOf(b) - state.order.indexOf(a)),
    laneOf,
    laneCount,
  }
}

function timeAgo(ms: number) {
  const diff = Math.max(1, Date.now() - ms)
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  return `${days}d ago`
}

export function GitGraph({ state, compact = false }: { state: RepoState; compact?: boolean }) {
  const ids = useMemo(() => getLog(state, 'HEAD', true), [state])
  const layout = useMemo(() => layoutCommits(state, ids), [state, ids])
  const [selected, setSelected] = useState<string | null>(null)

  if (!ids.length) {
    return (
      <div className="graph-shell flex min-h-[180px] flex-col items-center justify-center gap-2 p-6 text-center">
        <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03]">
          <CircleDot size={18} className="text-[#586980]" />
        </div>
        <div className="text-[12px] text-[#8fa0b6]">No commits yet.</div>
        <div className="font-mono text-[10px] text-[#586980]">Stage a file, then run git commit.</div>
        {Object.keys(state.branches).length ? (
          <div className="mt-1 flex flex-wrap justify-center gap-1">
            {Object.keys(state.branches).map((branch) => (
              <span key={branch} className="chip chip-mint">
                {branch}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    )
  }

  const rowHeight = compact ? 36 : 44
  const graphWidth = layout.laneCount * 22 + 26
  const width = Math.max(graphWidth + 240, 360)
  const height = layout.rows.length * rowHeight
  const selectedCommit = selected ? state.commits[selected] : null
  const parent = selectedCommit?.parents[0] ? state.commits[selectedCommit.parents[0]] : null
  const diffs = selectedCommit ? diffTrees(parent?.files ?? {}, selectedCommit.files) : []
  const head = headCommitId(state)

  const laneX = (lane: number) => 16 + lane * 22
  const rowY = (row: number) => row * rowHeight + rowHeight / 2

  return (
    <div className="graph-shell overflow-hidden">
      <div className="flex items-center gap-2 border-b border-white/[0.05] px-3 py-1.5">
        <GitCommitHorizontal size={12} className="text-[#7cf29b]" />
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6b7c92]">history</span>
        <span className="ml-auto font-mono text-[9px] text-[#586980]">
          {ids.length} commit{ids.length === 1 ? '' : 's'} · {layout.laneCount} lane{layout.laneCount === 1 ? '' : 's'}
        </span>
      </div>

      <div className="scroll-thin overflow-x-auto">
        <div className="relative" style={{ height, width }}>
          <svg width={width} height={height} className="absolute inset-0" aria-hidden>
            {layout.rows.map((id, row) =>
              (state.commits[id]?.parents ?? []).map((parentId, parentIndex) => {
                const parentRow = layout.rows.indexOf(parentId)
                if (parentRow === -1) return null
                const lane = layout.laneOf[parentId]
                const x1 = laneX(layout.laneOf[id])
                const y1 = rowY(row)
                const x2 = laneX(lane)
                const y2 = rowY(parentRow)
                const mid = y1 + (y2 - y1) / 2
                const color = LANE_COLORS[(parentIndex === 0 ? layout.laneOf[parentId] : layout.laneOf[id]) % LANE_COLORS.length]
                return (
                  <path
                    key={`${id}-${parentId}-${parentIndex}`}
                    d={x1 === x2 ? `M ${x1} ${y1} L ${x2} ${y2}` : `M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`}
                    fill="none"
                    stroke={color}
                    strokeWidth={parentIndex > 0 ? 1.5 : 2}
                    strokeOpacity={parentIndex > 0 ? 0.45 : 0.8}
                    strokeDasharray={parentIndex > 0 ? '3 3' : undefined}
                  />
                )
              }),
            )}
            {layout.rows.map((id, row) => {
              const lane = layout.laneOf[id]
              const color = LANE_COLORS[lane % LANE_COLORS.length]
              const isHead = id === head
              const isSelected = id === selected
              const parents = state.commits[id]?.parents.length ?? 0
              return (
                <g
                  key={id}
                  className="cursor-pointer"
                  onClick={() => setSelected(isSelected ? null : id)}
                  role="button"
                  aria-label={`Commit ${state.commits[id].message}`}
                >
                  <rect
                    x={laneX(lane) - 12}
                    y={rowY(row) - rowHeight / 2}
                    width={24}
                    height={rowHeight}
                    fill="transparent"
                  />
                  {isHead ? <circle cx={laneX(lane)} cy={rowY(row)} r="9" fill="none" stroke={color} strokeOpacity="0.28" /> : null}
                  <circle
                    cx={laneX(lane)}
                    cy={rowY(row)}
                    r={isSelected ? 7 : parents > 1 ? 6 : 5}
                    fill={parents > 1 ? '#0b111c' : color}
                    stroke={color}
                    strokeWidth={parents > 1 ? 2.5 : 1}
                  />
                </g>
              )
            })}
          </svg>

          {layout.rows.map((id, row) => {
            const commit = state.commits[id]
            const lane = layout.laneOf[id]
            const decos = decorations(state, id)
            const isHead = id === head
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelected(selected === id ? null : id)}
                className={cx(
                  'absolute flex items-center gap-2 rounded-md px-1.5 text-left transition-colors',
                  selected === id ? 'bg-white/[0.06]' : 'hover:bg-white/[0.035]',
                )}
                style={{ left: graphWidth, right: 4, top: rowY(row) - 15, height: 30 }}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className={cx('truncate font-mono text-[10.5px]', isHead ? 'text-[#eafff0]' : 'text-[#c3cede]')}>
                      {commit.message}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="font-mono text-[8.5px] text-[#64748b]">{id.slice(0, 7)}</span>
                    <span className="font-mono text-[8.5px] text-[#4c5d72]">· {timeAgo(commit.time)}</span>
                    {decos.slice(0, 2).map((deco) => (
                      <span
                        key={deco}
                        className={cx(
                          'rounded border px-1 font-mono text-[7.5px] leading-[13px]',
                          deco.startsWith('HEAD')
                            ? 'border-[#7cf29b]/30 bg-[#7cf29b]/10 text-[#7cf29b]'
                            : deco.startsWith('origin/')
                              ? 'border-[#67e8f9]/25 bg-[#67e8f9]/[0.07] text-[#67e8f9]'
                              : 'border-[#a78bfa]/25 bg-[#a78bfa]/[0.07] text-[#c4b5fd]',
                        )}
                      >
                        {deco}
                      </span>
                    ))}
                  </span>
                </span>
                {commit.parents.length > 1 ? <GitMerge size={11} className="shrink-0 text-[#a78bfa]" /> : null}
              </button>
            )
          })}
        </div>
      </div>

      {getBranches(state).length > 0 ? (
        <div className="flex flex-wrap items-center gap-1 border-t border-white/[0.05] px-3 py-1.5">
          {getBranches(state).map((branch) => (
            <span key={branch.name} className={cx('chip !text-[9px]', branch.current ? 'chip-mint' : '')}>
              {branch.current ? <CircleDot size={8} /> : null}
              {branch.name}
            </span>
          ))}
          {state.tracking['origin/main'] ? <span className="chip chip-violet !text-[9px]">origin/main</span> : null}
        </div>
      ) : null}

      {selectedCommit ? (
        <div className="border-t border-white/[0.06] bg-[#05080e]/60 px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] text-[#7cf29b]">{selectedCommit.id.slice(0, 7)}</span>
            <span className="text-[12px] text-[#eef6ff]">{selectedCommit.message}</span>
            <span className="ml-auto font-mono text-[9px] text-[#64748b]">
              {selectedCommit.author} · {timeAgo(selectedCommit.time)}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {diffs.length === 0 ? (
              <span className="font-mono text-[9px] text-[#64748b]">root commit or no file changes</span>
            ) : (
              diffs.map((diff) => (
                <span key={diff.path} className="rounded border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[8.5px]">
                  <span className="text-[#c3cede]">{diff.path}</span>{' '}
                  <span className="text-[#7cf29b]">+{diff.additions}</span>{' '}
                  <span className="text-[#fb7185]">-{diff.deletions}</span>
                </span>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}

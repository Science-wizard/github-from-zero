import type { ReactNode } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Cloud,
  FileText,
  FolderGit2,
  GitBranch,
  GitCommitHorizontal,
  GitMerge,
  GitPullRequest,
  Laptop,
  Layers,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react'
import type { VisualName } from '../lib/lesson-types'

/* ------------------------------ tiny pieces ------------------------------ */

function Node({
  label,
  hash,
  tone = 'mint',
  dim = false,
}: {
  label: string
  hash?: string
  tone?: 'mint' | 'violet' | 'cyan' | 'amber'
  dim?: boolean
}) {
  const colors = {
    mint: { dot: '#7cf29b', ring: 'rgba(124,242,155,0.26)' },
    violet: { dot: '#a78bfa', ring: 'rgba(167,139,250,0.26)' },
    cyan: { dot: '#67e8f9', ring: 'rgba(103,232,249,0.26)' },
    amber: { dot: '#fbbf24', ring: 'rgba(251,191,36,0.26)' },
  }[tone]
  return (
    <div className={`flex items-center gap-2.5 ${dim ? 'opacity-55' : ''}`}>
      <span
        className="relative grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full"
        style={{ background: colors.ring }}
      >
        <span className="h-2 w-2 rounded-full" style={{ background: colors.dot }} />
      </span>
      <div className="min-w-0">
        <div className="truncate font-mono text-[10.5px] text-[#d7e2ef]">{label}</div>
        {hash ? <div className="font-mono text-[9px] text-[#64748b]">{hash}</div> : null}
      </div>
    </div>
  )
}

function Panel({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 ${className}`}>
      <div className="mb-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#71829a]">{label}</div>
      {children}
    </div>
  )
}

const svgText = {
  fontFamily: 'JetBrains Mono, monospace',
  fontSize: 9,
  fill: '#8fa0b6',
}

/* ------------------------------- visuals -------------------------------- */

function VersionControl() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Panel label="folder chaos">
        <div className="space-y-1.5">
          {['essay_final.docx', 'essay_final_v2.docx', 'essay_final_REAL.docx', 'essay_final_use_this.docx', 'essay_final_ok_actually.docx'].map(
            (name, i) => (
              <div
                key={name}
                className="flex items-center gap-2 rounded-md border border-white/[0.05] bg-white/[0.03] px-2 py-1.5"
                style={{ transform: `translateX(${i * 4}px)`, opacity: 1 - i * 0.1 }}
              >
                <FileText size={11} className="text-[#5f7188]" />
                <span className="truncate font-mono text-[9.5px] text-[#8fa0b6]">{name}</span>
                {i === 4 ? <span className="ml-auto text-[8px] text-[#fb7185]">?</span> : null}
              </div>
            ),
          )}
        </div>
      </Panel>
      <Panel label="one readable history">
        <div className="relative space-y-3 pl-1">
          <div className="absolute bottom-2 left-[9px] top-2 w-px bg-gradient-to-b from-[#7cf29b]/50 to-[#a78bfa]/20" />
          <Node label="Add the conclusion" hash="f3a91c2" tone="mint" />
          <Node label="Rewrite the intro" hash="b7d04e1" tone="mint" />
          <Node label="Add sources" hash="09ca553" tone="cyan" />
          <Node label="First draft" hash="a1b2c3d" tone="violet" dim />
        </div>
      </Panel>
    </div>
  )
}

function GitVsGitHub() {
  return (
    <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
      <Panel label="on your laptop" className="flex-1">
        <div className="flex items-start gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#7cf29b]/10 text-[#7cf29b]">
            <Laptop size={16} />
          </span>
          <div>
            <div className="font-display text-sm font-semibold text-[#eef6ff]">Git</div>
            <div className="mt-0.5 text-[10.5px] leading-relaxed text-[#8fa0b6]">
              The engine. Works offline. Records every snapshot and branch.
            </div>
            <div className="mt-2 flex gap-1">
              <span className="chip chip-mint">local</span>
              <span className="chip">free</span>
            </div>
          </div>
        </div>
      </Panel>
      <div className="flex shrink-0 items-center justify-center gap-1 text-[#6b7c92] sm:flex-col">
        <ArrowRight size={14} className="hidden sm:block" />
        <span className="font-mono text-[8px] uppercase tracking-widest">push</span>
        <ArrowUp size={12} className="sm:hidden" />
        <ArrowDown size={12} className="hidden sm:block" />
        <span className="hidden font-mono text-[8px] uppercase tracking-widest sm:block">pull</span>
        <ArrowDown size={12} className="sm:hidden" />
      </div>
      <Panel label="in the cloud" className="flex-1">
        <div className="flex items-start gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#a78bfa]/10 text-[#a78bfa]">
            <Cloud size={16} />
          </span>
          <div>
            <div className="font-display text-sm font-semibold text-[#eef6ff]">GitHub</div>
            <div className="mt-0.5 text-[10.5px] leading-relaxed text-[#8fa0b6]">
              A shared copy. Adds pull requests, issues and reviews.
            </div>
            <div className="mt-2 flex gap-1">
              <span className="chip chip-violet">shared</span>
              <span className="chip">web</span>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  )
}

function ThreeTrees() {
  const stages = [
    { label: 'working tree', icon: FileText, files: ['README.md', 'notes.md'], tone: '#fbbf24', cmd: 'git add' },
    { label: 'index', icon: Layers, files: ['README.md'], tone: '#7cf29b', cmd: 'git commit' },
    { label: 'history', icon: GitCommitHorizontal, files: ['a1b2c3d'], tone: '#a78bfa' },
  ]
  return (
    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
      {stages.map((stage, index) => (
        <div key={stage.label} className="flex flex-1 items-center gap-2">
          <Panel label={stage.label} className="w-full">
            <div className="flex items-center gap-2">
              <stage.icon size={13} style={{ color: stage.tone }} />
              <div className="flex flex-wrap gap-1">
                {stage.files.map((file) => (
                  <span
                    key={file}
                    className="rounded border border-white/[0.07] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px]"
                    style={{ color: stage.tone }}
                  >
                    {file}
                  </span>
                ))}
              </div>
            </div>
          </Panel>
          {index < stages.length - 1 ? (
            <div className="flex shrink-0 flex-col items-center px-0.5 text-[#64748b]">
              <ArrowRight size={13} className="hidden sm:block" />
              <ArrowDown size={13} className="sm:hidden" />
              <span className="whitespace-nowrap font-mono text-[8px] text-[#7cf29b]">{stage.cmd}</span>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  )
}

function CommitAnatomy() {
  return (
    <div className="space-y-2.5">
      <div className="rounded-xl border border-[#7cf29b]/25 bg-[#7cf29b]/[0.045] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] text-[#7cf29b]">commit a1b2c3d</span>
          <span className="chip chip-mint">HEAD -&gt; main</span>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[9.5px] sm:grid-cols-4">
          <div>
            <div className="text-[8px] uppercase tracking-widest text-[#64748b]">author</div>
            <div className="text-[#cbd6e6]">you</div>
          </div>
          <div>
            <div className="text-[8px] uppercase tracking-widest text-[#64748b]">time</div>
            <div className="text-[#cbd6e6]">just now</div>
          </div>
          <div>
            <div className="text-[8px] uppercase tracking-widest text-[#64748b]">parent</div>
            <div className="text-[#cbd6e6]">09ca553</div>
          </div>
          <div>
            <div className="text-[8px] uppercase tracking-widest text-[#64748b]">tree</div>
            <div className="text-[#cbd6e6]">4 files</div>
          </div>
        </div>
        <div className="mt-2 rounded-md border border-white/[0.06] bg-[#05070c]/60 px-2 py-1.5 font-mono text-[10px] text-[#eef6ff]">
          Add hero section to the landing page
        </div>
      </div>
      <div className="flex justify-center text-[#586980]">
        <ArrowDown size={12} />
      </div>
      <div className="mx-auto flex w-3/4 items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
        <Node label="Add the base layout" hash="09ca553" tone="violet" dim />
        <span className="font-mono text-[8px] uppercase tracking-widest text-[#586980]">parent</span>
      </div>
    </div>
  )
}

function BranchModel() {
  return (
    <svg viewBox="0 0 540 205" className="w-full" role="img" aria-label="A feature branch growing from main and merging back">
      <defs>
        <linearGradient id="br-mint" x1="0" x2="1">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="100%" stopColor="#7cf29b" />
        </linearGradient>
      </defs>
      <path d="M45 150 H500" stroke="url(#br-mint)" strokeWidth="2" fill="none" opacity="0.75" />
      <path d="M150 150 C175 150 175 62 210 62 H350 C385 62 385 150 420 150" stroke="#a78bfa" strokeWidth="2" fill="none" opacity="0.85" strokeDasharray="4 4" />
      {[
        { x: 45, y: 150, c: '#5eead4', label: 'A' },
        { x: 150, y: 150, c: '#5eead4', label: 'B' },
        { x: 270, y: 150, c: '#5eead4', label: 'D' },
        { x: 420, y: 150, c: '#7cf29b', label: 'M' },
        { x: 210, y: 62, c: '#a78bfa', label: 'C' },
        { x: 340, y: 62, c: '#a78bfa', label: 'E' },
      ].map((n) => (
        <g key={n.label}>
          <circle cx={n.x} cy={n.y} r="7" fill="#0b111c" stroke={n.c} strokeWidth="2.5" />
          <text x={n.x} y={n.y + 22} textAnchor="middle" style={svgText}>
            {n.label}
          </text>
        </g>
      ))}
      <rect x="184" y="30" width="118" height="18" rx="9" fill="rgba(167,139,250,0.1)" stroke="rgba(167,139,250,0.3)" />
      <text x="243" y="42.5" textAnchor="middle" style={{ ...svgText, fill: '#c4b5fd', fontSize: 8 }}>
        feature/about
      </text>
      <rect x="424" y="104" width="94" height="18" rx="9" fill="rgba(124,242,155,0.1)" stroke="rgba(124,242,155,0.3)" />
      <text x="471" y="116.5" textAnchor="middle" style={{ ...svgText, fill: '#7cf29b', fontSize: 8 }}>
        merge
      </text>
      <text x="286" y="188" textAnchor="middle" style={{ ...svgText, fill: '#64748b', fontSize: 8 }}>
        main
      </text>
    </svg>
  )
}

function MergeFastForward() {
  return (
    <svg viewBox="0 0 540 170" className="w-full" role="img" aria-label="Fast-forward merge">
      <path d="M40 110 H500" stroke="#5eead4" strokeWidth="2" opacity="0.7" />
      <path d="M180 110 C200 110 200 55 240 55 H400 C430 55 430 110 460 110" stroke="#a78bfa" strokeWidth="2" fill="none" strokeDasharray="4 4" opacity="0.8" />
      {[
        { x: 40, y: 110, c: '#5eead4', label: 'A' },
        { x: 110, y: 110, c: '#5eead4', label: 'B' },
        { x: 180, y: 110, c: '#5eead4', label: 'C' },
        { x: 290, y: 55, c: '#a78bfa', label: 'D' },
        { x: 390, y: 55, c: '#a78bfa', label: 'E' },
        { x: 460, y: 110, c: '#7cf29b', label: 'F' },
      ].map((n) => (
        <g key={n.label}>
          <circle cx={n.x} cy={n.y} r="7" fill="#0b111c" stroke={n.c} strokeWidth="2.5" />
          <text x={n.x} y={n.y + 21} textAnchor="middle" style={svgText}>
            {n.label}
          </text>
        </g>
      ))}
      <rect x="176" y="76" width="150" height="20" rx="10" fill="rgba(124,242,155,0.1)" stroke="rgba(124,242,155,0.3)" />
      <text x="251" y="89.5" textAnchor="middle" style={{ ...svgText, fill: '#7cf29b', fontSize: 8 }}>
        main slides forward
      </text>
      <text x="250" y="150" textAnchor="middle" style={{ ...svgText, fill: '#64748b', fontSize: 8 }}>
        no new commit — main now points at F
      </text>
    </svg>
  )
}

function MergeCommit() {
  return (
    <svg viewBox="0 0 540 190" className="w-full" role="img" aria-label="Merge commit joining two branches">
      <path d="M40 135 H200 C230 135 230 65 270 65 H380" stroke="#a78bfa" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M40 135 H380" stroke="#5eead4" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M310 65 C360 65 360 135 410 135" stroke="#a78bfa" strokeWidth="2" fill="none" opacity="0.6" strokeDasharray="4 4" />
      <path d="M310 135 H410" stroke="#5eead4" strokeWidth="2" fill="none" opacity="0.6" />
      {[
        { x: 40, y: 135, c: '#5eead4', label: 'A' },
        { x: 150, y: 135, c: '#5eead4', label: 'B' },
        { x: 310, y: 135, c: '#5eead4', label: 'C' },
        { x: 270, y: 65, c: '#a78bfa', label: "B'" },
        { x: 380, y: 65, c: '#a78bfa', label: "C'" },
        { x: 450, y: 135, c: '#7cf29b', label: 'M' },
      ].map((n) => (
        <g key={n.label}>
          <circle cx={n.x} cy={n.y} r="7" fill="#0b111c" stroke={n.c} strokeWidth="2.5" />
          <text x={n.x} y={n.y + 21} textAnchor="middle" style={svgText}>
            {n.label}
          </text>
        </g>
      ))}
      <rect x="404" y="155" width="112" height="20" rx="10" fill="rgba(124,242,155,0.1)" stroke="rgba(124,242,155,0.3)" />
      <text x="460" y="168.5" textAnchor="middle" style={{ ...svgText, fill: '#7cf29b', fontSize: 8 }}>
        2 parents
      </text>
      <text x="330" y="38" textAnchor="middle" style={{ ...svgText, fill: '#c4b5fd', fontSize: 8 }}>
        feature/pricing
      </text>
      <text x="180" y="160" textAnchor="middle" style={{ ...svgText, fill: '#64748b', fontSize: 8 }}>
        main
      </text>
    </svg>
  )
}

function RemoteModel() {
  return (
    <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
      <Panel label="your repository">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#67e8f9]/10 text-[#67e8f9]">
            <Laptop size={15} />
          </span>
          <div>
            <div className="font-mono text-[10px] text-[#d7e2ef]">main</div>
            <div className="font-mono text-[9px] text-[#64748b]">3 commits</div>
          </div>
        </div>
      </Panel>
      <div className="flex flex-col items-center gap-1 py-1 font-mono text-[8px] uppercase tracking-widest">
        <div className="flex items-center gap-1 text-[#7cf29b]">
          <span>push</span>
          <ArrowUp size={11} />
        </div>
        <div className="h-4 w-px bg-white/10" />
        <div className="flex items-center gap-1 text-[#a78bfa]">
          <ArrowDown size={11} />
          <span>fetch</span>
        </div>
        <div className="flex items-center gap-1 text-[#67e8f9]">
          <ArrowDown size={11} />
          <span>pull</span>
        </div>
      </div>
      <Panel label="origin (GitHub)">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#a78bfa]/10 text-[#a78bfa]">
            <Cloud size={15} />
          </span>
          <div>
            <div className="font-mono text-[10px] text-[#d7e2ef]">origin/main</div>
            <div className="font-mono text-[9px] text-[#64748b]">team copy</div>
          </div>
        </div>
      </Panel>
    </div>
  )
}

function PrFlow() {
  const steps = [
    { icon: GitBranch, label: 'Branch', cmd: 'switch -c' },
    { icon: GitCommitHorizontal, label: 'Commit', cmd: 'commit' },
    { icon: Upload, label: 'Push', cmd: 'push' },
    { icon: GitPullRequest, label: 'Pull request', cmd: 'open' },
    { icon: Check, label: 'Review', cmd: 'approve' },
    { icon: GitMerge, label: 'Merge', cmd: 'merge' },
  ]
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {steps.map((step, i) => (
        <div key={step.label} className="flex items-center gap-1.5">
          <div
            className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 ${
              i === steps.length - 1
                ? 'border-[#7cf29b]/30 bg-[#7cf29b]/[0.07]'
                : 'border-white/[0.07] bg-white/[0.03]'
            }`}
          >
            <step.icon size={13} className={i === steps.length - 1 ? 'text-[#7cf29b]' : 'text-[#8fa0b6]'} />
            <div>
              <div className="whitespace-nowrap text-[10.5px] font-medium text-[#d7e2ef]">{step.label}</div>
              <div className="font-mono text-[8px] text-[#64748b]">{step.cmd}</div>
            </div>
          </div>
          {i < steps.length - 1 ? <ArrowRight size={11} className="shrink-0 text-[#45566d]" /> : null}
        </div>
      ))}
    </div>
  )
}

function RebaseVisual() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Panel label="before — tangled">
        <svg viewBox="0 0 240 118" className="w-full">
          <path d="M20 85 H210" stroke="#5eead4" strokeWidth="1.8" opacity="0.7" />
          <path d="M70 85 C90 85 90 35 120 35 H200" stroke="#a78bfa" strokeWidth="1.8" fill="none" opacity="0.8" />
          {[
            { x: 20, y: 85, c: '#5eead4' },
            { x: 70, y: 85, c: '#5eead4' },
            { x: 150, y: 85, c: '#5eead4' },
            { x: 120, y: 35, c: '#a78bfa' },
            { x: 200, y: 35, c: '#a78bfa' },
          ].map((n, i) => (
            <circle key={i} cx={n.x} cy={n.y} r="5.5" fill="#0b111c" stroke={n.c} strokeWidth="2" />
          ))}
          <text x="120" y="108" textAnchor="middle" style={{ ...svgText, fontSize: 7.5 }}>
            merge commit joins them
          </text>
        </svg>
      </Panel>
      <Panel label="after — replayed">
        <svg viewBox="0 0 240 118" className="w-full">
          <path d="M20 85 H210" stroke="#5eead4" strokeWidth="1.8" opacity="0.7" />
          <path d="M150 85 H210" stroke="#a78bfa" strokeWidth="1.8" fill="none" opacity="0.8" strokeDasharray="3 3" />
          {[
            { x: 20, y: 85, c: '#5eead4' },
            { x: 70, y: 85, c: '#5eead4' },
            { x: 150, y: 85, c: '#5eead4' },
            { x: 180, y: 85, c: '#a78bfa' },
            { x: 210, y: 85, c: '#a78bfa' },
          ].map((n, i) => (
            <circle key={i} cx={n.x} cy={n.y} r="5.5" fill="#0b111c" stroke={n.c} strokeWidth="2" />
          ))}
          <text x="180" y="62" textAnchor="middle" style={{ ...svgText, fill: '#c4b5fd', fontSize: 7.5 }}>
            same changes, new hashes
          </text>
          <text x="120" y="108" textAnchor="middle" style={{ ...svgText, fontSize: 7.5 }}>
            one straight line
          </text>
        </svg>
      </Panel>
    </div>
  )
}

function ConflictVisual() {
  const lines = [
    { text: '<<<<<<< HEAD', tone: 'marker' },
    { text: 'Pro: $24', tone: 'ours' },
    { text: '=======', tone: 'marker' },
    { text: 'Pro: $29', tone: 'theirs' },
    { text: '>>>>>>> feature/pricing', tone: 'marker' },
  ]
  return (
    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
      <div className="conflict-file">
        <div className="flex items-center gap-2 border-b border-white/[0.07] px-3 py-1.5">
          <span className="h-2 w-2 rounded-full bg-[#fb7185]" />
          <span className="font-mono text-[9.5px] text-[#8fa0b6]">pricing.md</span>
          <span className="ml-auto font-mono text-[8px] uppercase tracking-widest text-[#fb7185]">unmerged</span>
        </div>
        <div className="py-1">
          {lines.map((line, i) => (
            <div
              key={i}
              className={`conflict-line ${
                line.tone === 'marker' ? 'conflict-marker' : line.tone === 'ours' ? 'conflict-ours' : 'conflict-theirs'
              }`}
            >
              {line.text}
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <div className="rounded-lg border border-[#60a5fa]/25 bg-[#60a5fa]/[0.06] px-2.5 py-2">
          <div className="font-mono text-[8px] uppercase tracking-widest text-[#60a5fa]">ours — HEAD</div>
          <div className="mt-1 font-mono text-[10px] text-[#bcd9ff]">main changed $19 to $24</div>
        </div>
        <div className="rounded-lg border border-[#a78bfa]/25 bg-[#a78bfa]/[0.06] px-2.5 py-2">
          <div className="font-mono text-[8px] uppercase tracking-widest text-[#a78bfa]">theirs — branch</div>
          <div className="mt-1 font-mono text-[10px] text-[#dccdff]">feature changed $19 to $29</div>
        </div>
        <div className="rounded-lg border border-[#7cf29b]/20 bg-[#7cf29b]/[0.05] px-2.5 py-2">
          <div className="font-mono text-[8px] uppercase tracking-widest text-[#7cf29b]">you decide</div>
          <div className="mt-1 font-mono text-[10px] text-[#c9f7d5]">keep one, combine, or ask</div>
        </div>
      </div>
    </div>
  )
}

function StashVisual() {
  return (
    <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
      <Panel label="working tree">
        <div className="flex items-center gap-2 rounded-md border border-[#fbbf24]/25 bg-[#fbbf24]/[0.06] px-2 py-1.5">
          <FileText size={11} className="text-[#fbbf24]" />
          <span className="font-mono text-[9.5px] text-[#f5d58c]">README.md — half-edited</span>
        </div>
        <div className="mt-2 text-center font-mono text-[8px] text-[#64748b]">dirty, not ready</div>
      </Panel>
      <div className="flex flex-col items-center gap-1 font-mono text-[8px] uppercase tracking-widest">
        <span className="text-[#7cf29b]">git stash</span>
        <ArrowRight size={12} className="text-[#7cf29b]" />
        <span className="text-[#a78bfa]">stash pop</span>
        <ArrowRight size={12} className="text-[#a78bfa] rotate-180" />
      </div>
      <Panel label="the pocket">
        <div className="flex items-center gap-2 rounded-md border border-[#a78bfa]/25 bg-[#a78bfa]/[0.06] px-2 py-1.5">
          <Layers size={11} className="text-[#a78bfa]" />
          <span className="font-mono text-[9.5px] text-[#dccdff]">stash@{'{0}'} WIP on main</span>
        </div>
        <div className="mt-2 text-center font-mono text-[8px] text-[#64748b]">out of the way, not lost</div>
      </Panel>
    </div>
  )
}

function WorkflowVisual() {
  const steps = [
    { label: 'Pull latest', icon: ArrowDown },
    { label: 'Branch', icon: GitBranch },
    { label: 'Commit small', icon: GitCommitHorizontal },
    { label: 'Push branch', icon: Upload },
    { label: 'Open a PR', icon: GitPullRequest },
    { label: 'Review & merge', icon: GitMerge },
  ]
  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {steps.map((step, i) => (
          <div key={step.label} className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[#7cf29b]/10 font-mono text-[9px] text-[#7cf29b]">
              {i + 1}
            </span>
            <step.icon size={12} className="shrink-0 text-[#8fa0b6]" />
            <span className="truncate text-[10.5px] text-[#d7e2ef]">{step.label}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-center gap-1.5 font-mono text-[8.5px] uppercase tracking-widest text-[#64748b]">
        <RotateCcw size={10} />
        then start again from the new main
      </div>
    </div>
  )
}

/* -------------------------------- export -------------------------------- */

const visuals: Record<VisualName, () => ReactNode> = {
  'version-control': VersionControl,
  'git-vs-github': GitVsGitHub,
  'three-trees': ThreeTrees,
  'commit-anatomy': CommitAnatomy,
  'branch-model': BranchModel,
  'merge-ff': MergeFastForward,
  'merge-commit': MergeCommit,
  'remote-model': RemoteModel,
  'pr-flow': PrFlow,
  rebase: RebaseVisual,
  conflict: ConflictVisual,
  stash: StashVisual,
  workflow: WorkflowVisual,
}

export function Visual({ name }: { name: VisualName }) {
  const Body = visuals[name] ?? VersionControl
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#070b12]/80 p-3.5">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(400px_160px_at_10%_0%,rgba(124,242,155,0.06),transparent_70%)]" />
      <div className="relative">{Body()}</div>
    </div>
  )
}

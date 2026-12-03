import { useMemo, useState, type ReactNode } from 'react'
import { Check, Copy, Info, Lightbulb, Sparkles, TriangleAlert, Wrench } from 'lucide-react'

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

/* ------------------------------- inline text ------------------------------ */

export function RichText({ text, className }: { text: string; className?: string }) {
  const pieces = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
  return (
    <span className={className}>
      {pieces.map((piece, i) => {
        if (piece.startsWith('`') && piece.endsWith('`') && piece.length > 2) {
          return (
            <code key={i} className="inline-code">
              {piece.slice(1, -1)}
            </code>
          )
        }
        if (piece.startsWith('**') && piece.endsWith('**') && piece.length > 4) {
          return (
            <strong key={i} className="font-semibold text-[#eef6ff]">
              {piece.slice(2, -2)}
            </strong>
          )
        }
        return <span key={i}>{piece}</span>
      })}
    </span>
  )
}

/* --------------------------------- code ---------------------------------- */

function highlightLine(line: string): ReactNode {
  const trimmed = line.trimStart()
  if (trimmed.startsWith('#') || trimmed.startsWith('//')) {
    return <span className="tok-dim">{line}</span>
  }
  let code = line
  let comment = ''
  const hashIndex = line.indexOf('  #')
  if (hashIndex !== -1) {
    code = line.slice(0, hashIndex)
    comment = line.slice(hashIndex)
  }
  const tokens = code.split(/(\s+)/)
  let commandSeen = false
  return (
    <>
      {tokens.map((token, i) => {
        if (!token.trim()) return <span key={i}>{token}</span>
        let cls = 'text-[#d5dfec]'
        if (!commandSeen) {
          commandSeen = true
          cls = token === 'git' ? 'tok-cmd font-medium' : 'tok-cmd font-medium'
        } else if (/^--?[\w-]+/.test(token)) {
          cls = 'tok-flag'
        } else if (/^["'].*["']$/.test(token)) {
          cls = 'tok-str'
        } else if (/^\d+$/.test(token)) {
          cls = 'text-[#f0b6ff]'
        }
        return (
          <span key={i} className={cls}>
            {token}
          </span>
        )
      })}
      {comment ? <span className="tok-dim">{comment}</span> : null}
    </>
  )
}

export function CodeBlock({ code, caption }: { code: string; caption?: string }) {
  const [copied, setCopied] = useState(false)
  const lines = code.split('\n')

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard can be blocked — no big deal */
    }
  }

  return (
    <figure className="my-5">
      <div className="code-card">
        <div className="code-head">
          <span className="code-dot" style={{ background: '#fb7185' }} />
          <span className="code-dot" style={{ background: '#fbbf24' }} />
          <span className="code-dot" style={{ background: '#7cf29b' }} />
          <span className="ml-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#66758c]">terminal</span>
          <button onClick={copy} className="icon-btn ml-auto" aria-label="Copy code" title="Copy">
            {copied ? <Check size={13} className="text-[#7cf29b]" /> : <Copy size={13} />}
          </button>
        </div>
        <pre className="code-body scroll-thin">
          {lines.map((line, i) => (
            <div key={i} className="code-line">
              {highlightLine(line)}
            </div>
          ))}
        </pre>
      </div>
      {caption ? (
        <figcaption className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-[#66758c]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}

/* -------------------------------- callout -------------------------------- */

const calloutMeta = {
  why: { icon: Sparkles, label: 'Why it matters' },
  tip: { icon: Lightbulb, label: 'Tip' },
  warn: { icon: TriangleAlert, label: 'Careful' },
  info: { icon: Info, label: 'Good to know' },
  engineer: { icon: Wrench, label: 'Pro move' },
} as const

export function Callout({
  tone,
  title,
  text,
}: {
  tone: keyof typeof calloutMeta
  title: string
  text: string
}) {
  const meta = calloutMeta[tone]
  const Icon = meta.icon
  return (
    <div className="callout my-5" data-tone={tone}>
      <Icon className="callout-icon" size={17} />
      <div>
        <div className="callout-title">{title}</div>
        <div className="callout-text mt-0.5">
          <RichText text={text} />
        </div>
      </div>
    </div>
  )
}

/* --------------------------------- misc ---------------------------------- */

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cx('progress-track', className)}>
      <div className="progress-fill" style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` }} />
    </div>
  )
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <div className="eyebrow mb-3">{children}</div>
}

export function Confetti({ active }: { active: boolean }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 64 }, (_, i) => ({
        left: `${(i * 37 + 11) % 100}%`,
        drift: `${((i * 53) % 220) - 110}px`,
        spin: `${360 + ((i * 97) % 720)}deg`,
        dur: `${2.4 + ((i * 13) % 180) / 100}s`,
        delay: `${((i * 29) % 90) / 100}s`,
        color: ['#7cf29b', '#5eead4', '#67e8f9', '#a78bfa', '#fbbf24', '#fb7185'][i % 6],
        w: `${5 + (i % 4) * 2}px`,
        h: `${8 + (i % 3) * 4}px`,
      })),
    [],
  )
  if (!active) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              left: p.left,
              width: p.w,
              height: p.h,
              background: p.color,
              '--drift': p.drift,
              '--spin': p.spin,
              '--dur': p.dur,
              '--delay': p.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return <span className="kbd">{children}</span>
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
}) {
  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-lg p-5"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-lg text-[#f2f7fd]">{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="mt-3 text-sm text-[#b9c6d8]">{children}</div>
        {footer ? <div className="mt-5 flex justify-end gap-2">{footer}</div> : null}
      </div>
    </div>
  )
}

export function toneClass(tone?: 'mint' | 'violet' | 'cyan' | 'amber' | 'rose' | 'blue') {
  switch (tone) {
    case 'violet':
      return 'chip-violet'
    case 'amber':
      return 'chip-amber'
    case 'rose':
      return 'chip-rose'
    case 'cyan':
      return 'text-[#67e8f9]'
    case 'blue':
      return 'text-[#60a5fa]'
    default:
      return 'chip-mint'
  }
}

export function accentColor(tone?: 'mint' | 'violet' | 'cyan' | 'amber' | 'rose' | 'blue') {
  switch (tone) {
    case 'violet':
      return '#a78bfa'
    case 'cyan':
      return '#67e8f9'
    case 'amber':
      return '#fbbf24'
    case 'rose':
      return '#fb7185'
    case 'blue':
      return '#60a5fa'
    default:
      return '#7cf29b'
  }
}

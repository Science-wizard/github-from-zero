import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CornerDownLeft, RotateCcw, TerminalSquare } from 'lucide-react'
import type { Line } from '../lib/git'
import { cx } from './ui'

type Props = {
  lines: Line[]
  prompt: string
  onCommand: (command: string) => void
  onClear?: () => void
  onReset?: () => void
  suggestions?: string[]
  className?: string
}

export function Terminal({ lines, prompt, onCommand, onClear, onReset, suggestions = [], className }: Props) {
  const [value, setValue] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState(-1)
  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  function submit(raw: string) {
    const command = raw.trim()
    if (!command) return
    setHistory((prev) => [...prev, command])
    setCursor(-1)
    setValue('')
    onCommand(command)
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      submit(value)
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!history.length) return
      const next = cursor === -1 ? history.length - 1 : Math.max(0, cursor - 1)
      setCursor(next)
      setValue(history[next])
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (cursor === -1) return
      const next = cursor + 1
      if (next >= history.length) {
        setCursor(-1)
        setValue('')
      } else {
        setCursor(next)
        setValue(history[next])
      }
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      const trimmed = value.trim()
      const match = suggestions.find((s) => s.startsWith(trimmed) && s !== trimmed)
      if (match) setValue(match)
    }
  }

  return (
    <div className={cx('term flex min-h-0 flex-col', className)}>
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-3 py-1.5">
        <TerminalSquare size={12} className="text-[#7cf29b]" />
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6b7c92]">terminal</span>
        <div className="ml-auto flex items-center gap-1">
          {onReset ? (
            <button className="icon-btn !p-1" onClick={onReset} title="Reset the lab" aria-label="Reset the lab">
              <RotateCcw size={12} />
            </button>
          ) : null}
          {onClear ? (
            <button className="icon-btn !p-1" onClick={onClear} title="Clear the screen" aria-label="Clear the screen">
              <CornerDownLeft size={12} className="rotate-45" />
            </button>
          ) : null}
        </div>
      </div>

      <div
        ref={bodyRef}
        className="term-body scroll-thin min-h-[220px] flex-1 px-3 py-2.5"
        onClick={() => inputRef.current?.focus()}
      >
        {lines.length === 0 ? (
          <div className="space-y-1 text-[#66758c]">
            <div>Welcome to the Git sandbox.</div>
            <div>Type <span className="text-[#7cf29b]">help</span> for commands, or try one of the chips below.</div>
          </div>
        ) : null}
        {lines.map((line, index) => (
          <div key={index} className={cx('term-line', line.tone ? `t-${line.tone}` : 't-default')}>
            {line.parts
              ? line.parts.map((part, i) => <span key={i} className={part.tone ? `t-${part.tone}` : undefined}>{part.text}</span>)
              : line.text || '\u00a0'}
          </div>
        ))}
        <div className="flex items-center gap-2 pt-1">
          <span className="term-prompt shrink-0 font-mono text-[10.5px]">{prompt}</span>
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={handleKey}
            className="term-input"
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            aria-label="Git command"
            placeholder="type a command…"
          />
        </div>
      </div>

      {suggestions.length ? (
        <div className="flex flex-wrap gap-1 border-t border-white/[0.05] px-2.5 py-2">
          {suggestions.slice(0, 6).map((suggestion) => (
            <button key={suggestion} className="term-chip" onClick={() => submit(suggestion)} title={`Run: ${suggestion}`}>
              {suggestion}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

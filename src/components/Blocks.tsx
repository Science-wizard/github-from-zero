import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, CircleCheck, Sparkles, X } from 'lucide-react'
import type { Block, CompareSide } from '../lib/lesson-types'
import { useProgress } from '../lib/progress'
import { Callout, CodeBlock, cx, RichText } from './ui'
import { Visual } from './visuals'

function Compare({ left, right }: { left: CompareSide; right: CompareSide }) {
  const tones: Record<string, string> = {
    mint: 'border-[#7cf29b]/25 bg-[#7cf29b]/[0.04] text-[#7cf29b]',
    violet: 'border-[#a78bfa]/25 bg-[#a78bfa]/[0.04] text-[#a78bfa]',
    cyan: 'border-[#67e8f9]/25 bg-[#67e8f9]/[0.04] text-[#67e8f9]',
    amber: 'border-[#fbbf24]/25 bg-[#fbbf24]/[0.04] text-[#fbbf24]',
  }
  return (
    <div className="my-5 grid gap-3 sm:grid-cols-2">
      {[left, right].map((side, index) => (
        <div key={index} className={cx('rounded-2xl border p-4', tones[side.tone ?? (index === 0 ? 'amber' : 'mint')])}>
          <div className="font-display text-sm font-semibold">{side.title}</div>
          {side.subtitle ? <div className="mt-0.5 text-[11px] text-[#8fa0b6]">{side.subtitle}</div> : null}
          <ul className="mt-3 space-y-1.5">
            {side.items.map((item) => (
              <li key={item} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-[#c3cede]">
                {index === 0 ? (
                  <X size={13} className="mt-0.5 shrink-0 opacity-70" />
                ) : (
                  <Check size={13} className="mt-0.5 shrink-0 opacity-80" />
                )}
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function Keyterms({ items }: { items: { term: string; def: string }[] }) {
  return (
    <div className="my-5 grid gap-2 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.term} className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
          <div className="font-mono text-[11px] font-medium text-[#7cf29b]">{item.term}</div>
          <div className="mt-1 text-[12px] leading-relaxed text-[#9fb0c4]">{item.def}</div>
        </div>
      ))}
    </div>
  )
}

function CommandList({ items }: { items: { cmd: string; what: string }[] }) {
  return (
    <div className="my-5 overflow-hidden rounded-xl border border-white/[0.07]">
      {items.map((item, index) => (
        <div
          key={item.cmd}
          className={cx(
            'flex flex-col gap-1 px-3.5 py-2.5 sm:flex-row sm:items-center sm:gap-4',
            index % 2 === 0 ? 'bg-white/[0.025]' : 'bg-transparent',
          )}
        >
          <code className="inline-code w-fit shrink-0 !text-[11px]">{item.cmd}</code>
          <span className="text-[12px] text-[#9fb0c4]">{item.what}</span>
        </div>
      ))}
    </div>
  )
}

function Quiz({
  block,
}: {
  block: Extract<Block, { type: 'quiz' }>
}) {
  const { progress, setFlag } = useProgress()
  const already = Boolean(progress.flags[block.flagKey])
  const [picked, setPicked] = useState<number | null>(already ? block.answer : null)
  const correct = picked === block.answer

  function choose(index: number) {
    if (correct) return
    setPicked(index)
    if (index === block.answer) setFlag(block.flagKey, true)
  }

  return (
    <div className="my-6 rounded-2xl border border-[#67e8f9]/20 bg-[#67e8f9]/[0.03] p-4">
      <div className="flex items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-lg bg-[#67e8f9]/12 text-[#67e8f9]">
          <Sparkles size={13} />
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#67e8f9]">quick check</span>
        {correct ? (
          <span className="chip chip-mint ml-auto">
            <CircleCheck size={10} /> answered
          </span>
        ) : null}
      </div>
      <p className="mt-2.5 font-display text-[15px] font-medium leading-snug text-[#eef6ff]">{block.question}</p>
      <div className="mt-3 space-y-1.5">
        {block.options.map((option, index) => {
          const isPicked = picked === index
          const state = isPicked ? (index === block.answer ? 'correct' : 'wrong') : ''
          return (
            <button
              key={option}
              type="button"
              className={cx('quiz-option', state)}
              onClick={() => choose(index)}
              aria-pressed={isPicked}
            >
              <span className="quiz-letter">{String.fromCharCode(65 + index)}</span>
              <span>{option}</span>
              {isPicked && index === block.answer ? <Check size={14} className="ml-auto shrink-0 text-[#7cf29b]" /> : null}
              {isPicked && index !== block.answer ? <X size={14} className="ml-auto shrink-0 text-[#fb7185]" /> : null}
            </button>
          )
        })}
      </div>
      {picked !== null && !correct ? (
        <p className="mt-2.5 text-[11.5px] text-[#fca5b1]">Not quite — try another answer. There is no penalty.</p>
      ) : null}
      {correct ? (
        <p className="mt-3 rounded-lg border border-[#7cf29b]/20 bg-[#7cf29b]/[0.06] px-3 py-2 text-[11.5px] leading-relaxed text-[#c9f7d5]">
          <RichText text={block.explain} />
        </p>
      ) : null}
    </div>
  )
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="lesson-body">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'lead':
            return (
              <p key={index} className="lead mb-5 mt-1">
                <RichText text={block.text} />
              </p>
            )
          case 'p':
            return (
              <p key={index} className="mb-4">
                <RichText text={block.text} />
              </p>
            )
          case 'h':
            return (
              <h2 key={index} className="mb-3 flex items-center gap-2">
                <span className="h-3.5 w-1 rounded-full bg-[#7cf29b]/70" />
                {block.text}
              </h2>
            )
          case 'list':
            return block.ordered ? (
              <ol key={index} className="mb-5 space-y-2">
                {block.items.map((item, i) => (
                  <li key={i} className="flex gap-2.5 text-[13px] leading-relaxed text-[#c3cede]">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border border-white/[0.08] bg-white/[0.03] font-mono text-[9px] text-[#7cf29b]">
                      {i + 1}
                    </span>
                    <span>
                      <RichText text={item} />
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <ul key={index} className="mb-5 space-y-2">
                {block.items.map((item, i) => (
                  <li key={i} className="flex gap-2.5 text-[13px] leading-relaxed text-[#c3cede]">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#7cf29b]/60" />
                    <span>
                      <RichText text={item} />
                    </span>
                  </li>
                ))}
              </ul>
            )
          case 'callout':
            return <Callout key={index} tone={block.tone} title={block.title} text={block.text} />
          case 'code':
            return <CodeBlock key={index} code={block.code} caption={block.caption} />
          case 'compare':
            return <Compare key={index} left={block.left} right={block.right} />
          case 'keyterms':
            return <Keyterms key={index} items={block.items} />
          case 'commandList':
            return <CommandList key={index} items={block.items} />
          case 'visual':
            return (
              <figure key={index} className="my-6">
                <Visual name={block.name} />
                {block.caption ? (
                  <figcaption className="mt-2 text-center text-[11px] text-[#71829a]">{block.caption}</figcaption>
                ) : null}
              </figure>
            )
          case 'quiz':
            return <Quiz key={index} block={block} />
          case 'cta':
            return (
              <div
                key={index}
                className="my-6 rounded-2xl border border-[#a78bfa]/25 bg-gradient-to-br from-[#a78bfa]/[0.09] to-[#67e8f9]/[0.04] p-4"
              >
                <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#c4b5fd]">{block.label}</div>
                <div className="mt-1.5 font-display text-base font-semibold text-[#f2f7fd]">{block.title}</div>
                <p className="mt-1 text-[12px] leading-relaxed text-[#a9b7cb]">{block.text}</p>
                <Link to={block.to} className="btn btn-soft btn-sm mt-3">
                  Open the lab <ArrowRight size={12} />
                </Link>
              </div>
            )
          default:
            return null
        }
      })}
    </div>
  )
}

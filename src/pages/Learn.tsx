import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Flame,
  GitBranch,
  Rocket,
  Sparkles,
  Sprout,
  TerminalSquare,
  Trophy,
  Users,
  Zap,
} from 'lucide-react'
import { allLessons, modules, totalLessons, totalXp } from '../lib/curriculum'
import type { Module } from '../lib/lesson-types'
import { useProgress } from '../lib/progress'
import { accentColor, ProgressBar } from '../components/ui'

const icons = {
  sprout: Sprout,
  terminal: TerminalSquare,
  branch: GitBranch,
  users: Users,
  sparkles: Sparkles,
  rocket: Rocket,
}

function ModuleSection({ module, index }: { module: Module; index: number }) {
  const { progress } = useProgress()
  const Icon = icons[module.icon]
  const accent = accentColor(module.accent)
  const done = module.lessons.filter((lesson) => progress.completed[lesson.id]).length
  const minutes = module.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0)
  const next = module.lessons.find((lesson) => !progress.completed[lesson.id]) ?? module.lessons[0]

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.45 }}
      className="relative overflow-hidden rounded-[22px] border border-white/[0.07] bg-white/[0.018]"
      style={{ '--accent': accent } as CSSProperties}
    >
      <div className="absolute inset-y-0 left-0 w-[2px]" style={{ background: `linear-gradient(180deg, ${accent}, transparent 85%)` }} />
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start gap-4">
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
            style={{ color: accent, borderColor: `${accent}30`, background: `${accent}10` }}
          >
            <Icon size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#586980]">module {module.code}</span>
              {done === module.lessons.length ? (
                <span className="chip chip-mint !text-[8px]">
                  <Check size={8} /> complete
                </span>
              ) : done > 0 ? (
                <span className="chip !text-[8px]">{done} of {module.lessons.length}</span>
              ) : null}
            </div>
            <h2 className="mt-0.5 font-display text-[19px] font-semibold tracking-tight text-[#eef6ff]">{module.title}</h2>
            <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-[#8fa0b6]">{module.description}</p>
          </div>
          <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
            <span className="font-mono text-[9px] text-[#64748b]">{minutes} min · {module.lessons.length} lessons</span>
            <Link to={`/learn/${next.id}`} className="btn btn-ghost btn-sm mt-1">
              {done > 0 && done < module.lessons.length ? 'Continue' : done === module.lessons.length ? 'Review' : 'Start'} <ArrowRight size={11} />
            </Link>
          </div>
        </div>

        <div className="mt-4 space-y-1">
          {module.lessons.map((lesson, lessonIndex) => {
            const complete = Boolean(progress.completed[lesson.id])
            return (
              <Link
                key={lesson.id}
                to={`/learn/${lesson.id}`}
                className="group flex items-center gap-3 rounded-xl border border-transparent px-2.5 py-2.5 transition-colors hover:border-white/[0.08] hover:bg-white/[0.03]"
              >
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border font-mono text-[9px] ${
                    complete
                      ? 'border-[#7cf29b]/25 bg-[#7cf29b]/10 text-[#7cf29b]'
                      : 'border-white/[0.08] bg-white/[0.025] text-[#7d8ea3]'
                  }`}
                >
                  {complete ? <Check size={11} /> : `${module.id}.${lessonIndex + 1}`}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[13px] font-medium text-[#dbe5f1] group-hover:text-[#eef6ff]">{lesson.title}</span>
                    {!complete && next.id === lesson.id ? <span className="chip !px-1.5 !py-0 !text-[8px]">next up</span> : null}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-[#71829a]">{lesson.tagline}</span>
                </span>
                <span className="hidden items-center gap-3 sm:flex">
                  <span className="flex items-center gap-1 font-mono text-[9px] text-[#586980]">
                    <Clock size={9} /> {lesson.minutes}m
                  </span>
                  <span className="font-mono text-[9px] text-[#586980]">{lesson.xp} XP</span>
                  <ChevronRight size={13} className="text-[#45566d] transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </motion.section>
  )
}

export function Learn() {
  const { progress, level, streak } = useProgress()
  const completed = Object.keys(progress.completed).length
  const nextLesson = allLessons.find((lesson) => !progress.completed[lesson.id]) ?? allLessons[0]
  const allDone = completed === totalLessons

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">the path</div>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.8rem)] font-semibold leading-[1.05] tracking-tight">
            Learn Git by <span className="text-gradient">doing it.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-[#8fa0b6]">
            Twenty-one short lessons across six modules. Read the idea, watch the picture, then type the real commands in the lab beside it.
          </p>
        </div>
        <Link to={`/learn/${nextLesson.id}`} className="btn btn-primary">
          {completed === 0 ? 'Start lesson one' : allDone ? 'Review the last lesson' : `Resume: ${nextLesson.title}`}
          <ArrowRight size={14} />
        </Link>
      </div>

      <div className="card mt-6 grid gap-4 p-4 sm:grid-cols-[1.4fr_1fr_1fr] sm:p-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#7cf29b]/10 font-mono text-[11px] font-bold text-[#7cf29b]">
              {level.index + 1}
            </span>
            <div>
              <div className="text-[13px] font-semibold text-[#eef6ff]">{level.name}</div>
              <div className="font-mono text-[9px] text-[#64748b]">{progress.xp} / {totalXp} XP</div>
            </div>
            <span className="ml-auto font-mono text-[9px] text-[#64748b]">{Math.round((progress.xp / totalXp) * 100)}%</span>
          </div>
          <ProgressBar value={progress.xp / totalXp} className="mt-3" />
          <div className="mt-2 text-[10.5px] text-[#71829a]">{level.blurb}</div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
          <Trophy size={16} className="text-[#7cf29b]" />
          <div>
            <div className="font-display text-lg font-semibold leading-none text-[#eef6ff]">
              {completed}
              <span className="text-[#586980]">/{totalLessons}</span>
            </div>
            <div className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#64748b]">lessons complete</div>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
          <Flame size={16} className="text-[#fbbf24]" />
          <div>
            <div className="font-display text-lg font-semibold leading-none text-[#eef6ff]">
              {streak}
              <span className="ml-1 text-[11px] font-normal text-[#586980]">day{streak === 1 ? '' : 's'}</span>
            </div>
            <div className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#64748b]">current streak</div>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {modules.map((module, index) => (
          <ModuleSection key={module.id} module={module} index={index} />
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to="/playground" className="card card-interactive flex items-center gap-3 p-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#67e8f9]/10 text-[#67e8f9]">
            <TerminalSquare size={17} />
          </span>
          <span>
            <span className="block text-[12.5px] font-medium text-[#eef6ff]">Feeling curious?</span>
            <span className="block text-[11px] text-[#8fa0b6]">Open the freeform playground and break things.</span>
          </span>
          <ArrowRight size={14} className="ml-auto text-[#45566d]" />
        </Link>
        <Link to="/github" className="card card-interactive flex items-center gap-3 p-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#a78bfa]/10 text-[#a78bfa]">
            <GitBranch size={17} />
          </span>
          <span>
            <span className="block text-[12.5px] font-medium text-[#eef6ff]">Ready to collaborate?</span>
            <span className="block text-[11px] text-[#8fa0b6]">Open, review and merge a pull request.</span>
          </span>
          <ArrowRight size={14} className="ml-auto text-[#45566d]" />
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-[#fbbf24]/20 bg-[#fbbf24]/[0.04] px-4 py-3.5">
        <Zap size={15} className="text-[#fbbf24]" />
        <span className="text-[12px] text-[#c3cede]">
          Want the commands on one page? The cheat sheet is designed to be kept open in a second tab.
        </span>
        <Link to="/cheatsheet" className="btn btn-ghost btn-sm ml-auto">
          <BookOpen size={12} /> Open cheat sheet
        </Link>
      </div>
    </div>
  )
}

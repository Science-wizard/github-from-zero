import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  GitBranch,
  Sparkles,
  TerminalSquare,
  Trophy,
} from 'lucide-react'
import { Blocks } from '../components/Blocks'
import { Lab } from '../components/Lab'
import { getLesson, getModule, nextLesson, prevLesson } from '../lib/curriculum'
import { useProgress } from '../lib/progress'
import { accentColor, cx } from '../components/ui'

export function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>()
  const { progress } = useProgress()
  const lesson = lessonId ? getLesson(lessonId) : undefined

  if (!lesson) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#fb7185]">404</div>
        <h1 className="mt-2 font-display text-2xl font-semibold">That lesson does not exist.</h1>
        <p className="mt-2 text-[13px] text-[#8fa0b6]">It may have been renamed, or the link is missing a number.</p>
        <Link to="/learn" className="btn btn-primary mt-5">
          Back to the path <ArrowRight size={13} />
        </Link>
      </div>
    )
  }

  const module = getModule(lesson.moduleId)
  const indexInModule = module ? module.lessons.findIndex((item) => item.id === lesson.id) : 0
  const complete = Boolean(progress.completed[lesson.id])
  const prev = prevLesson(lesson.id)
  const next = nextLesson(lesson.id)
  const accent = accentColor(module?.accent)

  return (
    <div className="mx-auto max-w-[1440px]">
      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[9.5px] text-[#586980]">
        <Link to="/learn" className="transition-colors hover:text-[#c3cede]">Learn</Link>
        <ChevronRight size={10} />
        <span style={{ color: accent }}>Module {module?.code}</span>
        <ChevronRight size={10} />
        <span className="text-[#8fa0b6]">{module?.title}</span>
        <span className="ml-auto flex items-center gap-1.5">
          {module?.lessons.map((item, i) => (
            <span
              key={item.id}
              className={cx(
                'h-1.5 rounded-full transition-all',
                i === indexInModule ? 'w-5' : 'w-1.5',
                progress.completed[item.id] ? 'bg-[#7cf29b]' : i === indexInModule ? 'bg-[#7cf29b]/60' : 'bg-white/15',
              )}
            />
          ))}
        </span>
      </div>

      <div className="mt-4 grid gap-8 xl:grid-cols-[minmax(0,1fr)_560px] xl:gap-10">
        <motion.article
          key={lesson.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="min-w-0"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip" style={{ borderColor: `${accent}33`, color: accent, background: `${accent}10` }}>
              module {module?.code}
            </span>
            <span className="chip">
              <Clock size={9} /> {lesson.minutes} min
            </span>
            <span className="chip">
              <Sparkles size={9} /> {lesson.xp} XP
            </span>
            {complete ? (
              <span className="chip chip-mint">
                <Check size={9} /> completed
              </span>
            ) : null}
          </div>

          <h1 className="mt-3 font-display text-[clamp(1.8rem,3.8vw,2.6rem)] font-semibold leading-[1.06] tracking-tight">
            {lesson.title}
          </h1>
          <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#8fa0b6]">{lesson.tagline}</p>

          <div className="mt-4 flex items-center gap-3 xl:hidden">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => document.getElementById('lab')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <TerminalSquare size={12} /> Jump to the lab
            </button>
            <span className="font-mono text-[9px] text-[#586980]">{lesson.lab.tasks.length} hands-on tasks</span>
          </div>

          <div className="mt-7">
            <Blocks blocks={lesson.blocks} />
          </div>

          <div id="lab" className="mt-8 scroll-mt-24 xl:hidden">
            <div className="mb-2 flex items-center gap-2">
              <TerminalSquare size={14} className="text-[#7cf29b]" />
              <h2 className="font-display text-[15px] font-semibold text-[#eef6ff]">Your turn</h2>
              <span className="font-mono text-[9px] text-[#586980]">everything here is simulated</span>
            </div>
            <Lab
              scenario={lesson.lab.scenario}
              intro={lesson.lab.intro}
              hints={lesson.lab.hints}
              tasks={lesson.lab.tasks}
              solution={lesson.lab.solution}
              lessonId={lesson.id}
              xp={lesson.xp}
              nextHref={next ? `/learn/${next.id}` : undefined}
              nextLabel={next ? next.title : undefined}
            />
          </div>

          <div className="mt-10 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Trophy size={15} className={complete ? 'text-[#7cf29b]' : 'text-[#586980]'} />
              <span className="font-display text-[13px] font-semibold text-[#eef6ff]">
                {complete ? 'Lesson complete.' : 'Finish the lab to complete this lesson.'}
              </span>
              {complete ? <span className="chip chip-mint ml-auto">+{lesson.xp} XP earned</span> : null}
            </div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#71829a]">
              {complete
                ? 'Nice. The next lesson builds directly on this one.'
                : 'The checklist in the lab is the source of truth. Use a hint whenever you need one — there is no penalty.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {prev ? (
                <Link to={`/learn/${prev.id}`} className="btn btn-ghost btn-sm">
                  <ArrowLeft size={12} /> {prev.title}
                </Link>
              ) : (
                <Link to="/learn" className="btn btn-ghost btn-sm">
                  <ArrowLeft size={12} /> All modules
                </Link>
              )}
              {next ? (
                <Link to={`/learn/${next.id}`} className="btn btn-soft btn-sm ml-auto">
                  {next.title} <ArrowRight size={12} />
                </Link>
              ) : (
                <Link to="/progress" className="btn btn-soft btn-sm ml-auto">
                  See your progress <ArrowRight size={12} />
                </Link>
              )}
            </div>
          </div>

          {module ? (
            <div className="mt-6">
              <div className="mb-2 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#586980]">
                <BookOpen size={10} /> more in {module.title}
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {module.lessons
                  .filter((item) => item.id !== lesson.id)
                  .map((item) => (
                    <Link
                      key={item.id}
                      to={`/learn/${item.id}`}
                      className="group flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2 transition-colors hover:border-white/[0.14]"
                    >
                      <span className={cx('h-1.5 w-1.5 rounded-full', progress.completed[item.id] ? 'bg-[#7cf29b]' : 'bg-white/20')} />
                      <span className="truncate text-[11.5px] text-[#b9c6d8] group-hover:text-[#eef6ff]">{item.title}</span>
                      <ArrowRight size={11} className="ml-auto shrink-0 text-[#45566d]" />
                    </Link>
                  ))}
              </div>
            </div>
          ) : null}
        </motion.article>

        <div className="hidden min-w-0 xl:block">
          <div className="scroll-thin xl:sticky xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto xl:pr-1">
            <div className="mb-2 flex items-center gap-2">
              <TerminalSquare size={14} className="text-[#7cf29b]" />
              <h2 className="font-display text-[13px] font-semibold text-[#eef6ff]">Your turn</h2>
              <span className="font-mono text-[9px] text-[#586980]">simulated · safe to break</span>
              <span className="ml-auto flex items-center gap-1 font-mono text-[9px] text-[#586980]">
                <GitBranch size={9} /> live graph
              </span>
            </div>
            <Lab
              scenario={lesson.lab.scenario}
              intro={lesson.lab.intro}
              hints={lesson.lab.hints}
              tasks={lesson.lab.tasks}
              solution={lesson.lab.solution}
              lessonId={lesson.id}
              xp={lesson.xp}
              nextHref={next ? `/learn/${next.id}` : undefined}
              nextLabel={next ? next.title : undefined}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

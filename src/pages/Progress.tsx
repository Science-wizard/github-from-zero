import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Check,
  CircleCheck,
  Flame,
  GitBranch,
  GitCommitHorizontal,
  GitMerge,
  GitPullRequest,
  GraduationCap,
  Lock,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react'
import { allLessons, modules, totalLessons, totalXp } from '../lib/curriculum'
import { LEVELS, useProgress } from '../lib/progress'
import { cx, Modal, ProgressBar } from '../components/ui'

type Badge = {
  id: string
  title: string
  text: string
  icon: typeof Trophy
  earned: boolean
}

export function ProgressPage() {
  const { progress, level, streak, bestStreak, reset } = useProgress()
  const [confirmReset, setConfirmReset] = useState(false)
  const completed = Object.keys(progress.completed).length
  const pct = Math.round((completed / totalLessons) * 100)
  const nextLesson = allLessons.find((lesson) => !progress.completed[lesson.id]) ?? allLessons[0]
  const allDone = completed === totalLessons
  const modulesDone = modules.filter((module) => module.lessons.every((lesson) => progress.completed[lesson.id])).length
  const xpPct = Math.round((progress.xp / totalXp) * 100)
  const nextLevelXp = level.next

  const badges = useMemo<Badge[]>(
    () => [
      {
        id: 'first',
        title: 'First snapshot',
        text: 'Complete “Your first repository”.',
        icon: GitCommitHorizontal,
        earned: Boolean(progress.completed['1-3']),
      },
      {
        id: 'branch',
        title: 'Branch explorer',
        text: 'Create and switch branches without fear.',
        icon: GitBranch,
        earned: Boolean(progress.completed['3-1']),
      },
      {
        id: 'team',
        title: 'Team player',
        text: 'Finish the collaboration module.',
        icon: Users,
        earned: Boolean(progress.completed['4-3']),
      },
      {
        id: 'pr',
        title: 'Reviewed & merged',
        text: 'Merge a pull request in the GitHub lab.',
        icon: GitPullRequest,
        earned: Boolean(progress.flags['pr:merged']),
      },
      {
        id: 'conflict',
        title: 'Conflict resolver',
        text: 'Resolve a real conflict in the Conflict Lab.',
        icon: GitMerge,
        earned: Boolean(progress.flags['conflict:resolved']),
      },
      {
        id: 'streak',
        title: 'Three-day streak',
        text: 'Come back three days in a row.',
        icon: Flame,
        earned: streak >= 3,
      },
      {
        id: 'halfway',
        title: 'Halfway there',
        text: 'Complete 11 of 21 lessons.',
        icon: Zap,
        earned: completed >= 11,
      },
      {
        id: 'graduate',
        title: 'Zero to merged',
        text: 'Complete every lesson in the path.',
        icon: GraduationCap,
        earned: allDone,
      },
    ],
    [progress.completed, progress.flags, streak, completed, allDone],
  )

  const earnedCount = badges.filter((badge) => badge.earned).length

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">stored locally · no account</div>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.8rem)] font-semibold leading-[1.05] tracking-tight">
            Your <span className="text-gradient">progress.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-[#8fa0b6]">
            XP, levels, badges and the exact lessons you have finished. It all lives in this browser, so it survives a refresh but not a cleared cache.
          </p>
        </div>
        <button className="btn btn-ghost btn-sm text-[#fb7185]" onClick={() => setConfirmReset(true)}>
          <RotateCcw size={12} /> Reset progress
        </button>
      </div>

      <div className="relative mt-6 overflow-hidden rounded-[24px] border border-[#7cf29b]/20 bg-gradient-to-br from-[#7cf29b]/[0.1] via-[#0b111c] to-[#a78bfa]/[0.1] p-5 sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(420px_180px_at_20%_0%,rgba(124,242,155,0.14),transparent_70%)]" />
        <div className="relative grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#7cf29b]/30 bg-[#7cf29b]/10 font-mono text-xl font-bold text-[#7cf29b]">
              {level.index + 1}
            </span>
            <div>
              <div className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#7cf29b]">current level</div>
              <div className="font-display text-xl font-semibold text-[#eef6ff]">{level.name}</div>
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-semibold text-[#eef6ff]">{progress.xp}</span>
              <span className="font-mono text-[10px] text-[#64748b]">/ {totalXp} XP</span>
              <span className="ml-auto font-mono text-[9px] text-[#7cf29b]">{xpPct}%</span>
            </div>
            <ProgressBar value={progress.xp / totalXp} className="mt-2" />
            <div className="mt-1.5 text-[10.5px] text-[#8fa0b6]">
              {nextLevelXp
                ? `${nextLevelXp - progress.xp} XP until ${LEVELS[level.index + 1]?.name ?? 'the next level'}. ${level.blurb}`
                : 'You reached the top level. Everything from here is bonus practice.'}
            </div>
          </div>
          <div className="flex gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 font-display text-lg font-semibold text-[#efefff]">
                <Flame size={15} className="text-[#fbbf24]" /> {streak}
              </div>
              <div className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#64748b]">day streak</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 font-display text-lg font-semibold text-[#efefff]">
                <Trophy size={15} className="text-[#7cf29b]" /> {earnedCount}
              </div>
              <div className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#64748b]">badges</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        {[
          { icon: CircleCheck, label: 'lessons complete', value: `${completed}/${totalLessons}`, extra: `${pct}%` },
          { icon: GraduationCap, label: 'modules finished', value: `${modulesDone}/${modules.length}`, extra: 'all lessons' },
          { icon: Sparkles, label: 'XP earned', value: `${progress.xp}`, extra: 'total XP' },
          { icon: Flame, label: 'best streak', value: `${bestStreak}`, extra: 'days in a row' },
        ].map((stat) => (
          <div key={stat.label} className="card flex items-center gap-3 p-3.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.04] text-[#8fa0b6]">
              <stat.icon size={14} />
            </span>
            <div>
              <div className="font-display text-base font-semibold leading-none text-[#eef6ff]">{stat.value}</div>
              <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.12em] text-[#64748b]">{stat.label}</div>
            </div>
            <span className="ml-auto font-mono text-[8.5px] text-[#586980]">{stat.extra}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#7cf29b]/10 text-[#7cf29b]">
              <Award size={14} />
            </span>
            <h2 className="font-display text-[14px] font-semibold text-[#eef6ff]">The path</h2>
            <span className="ml-auto font-mono text-[9px] text-[#586980]">{pct}% complete</span>
          </div>
          <div className="mt-3.5 space-y-3">
            {modules.map((module) => {
              const done = module.lessons.filter((lesson) => progress.completed[lesson.id]).length
              const complete = done === module.lessons.length
              return (
                <div key={module.id}>
                  <div className="flex items-center gap-2">
                    <span className={cx('grid h-5 w-5 place-items-center rounded-md border font-mono text-[8px]', complete ? 'border-[#7cf29b]/30 bg-[#7cf29b]/10 text-[#7cf29b]' : 'border-white/[0.08] bg-white/[0.03] text-[#7d8ea3]')}>
                      {complete ? <Check size={9} /> : module.code}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[11.5px] text-[#c3cede]">{module.title}</span>
                    <span className="font-mono text-[8.5px] text-[#586980]">{done}/{module.lessons.length}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 pl-7">
                    {module.lessons.map((lesson) => (
                      <Link
                        key={lesson.id}
                        to={`/learn/${lesson.id}`}
                        title={lesson.title}
                        className={cx(
                          'h-1.5 flex-1 rounded-full transition-colors',
                          progress.completed[lesson.id] ? 'bg-[#7cf29b]/70' : 'bg-white/10 hover:bg-white/25',
                        )}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="card p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#a78bfa]/10 text-[#a78bfa]">
              <Zap size={14} />
            </span>
            <h2 className="font-display text-[14px] font-semibold text-[#eef6ff]">Levels</h2>
            <span className="ml-auto font-mono text-[9px] text-[#586980]">XP tiers</span>
          </div>
          <div className="mt-3 space-y-1">
            {LEVELS.map((item, index) => {
              const reached = progress.xp >= item.min
              const current = index === level.index
              return (
                <div
                  key={item.name}
                  className={cx(
                    'flex items-center gap-2.5 rounded-lg px-2 py-1.5',
                    current ? 'bg-[#7cf29b]/[0.08] ring-1 ring-inset ring-[#7cf29b]/20' : '',
                  )}
                >
                  <span
                    className={cx(
                      'grid h-6 w-6 place-items-center rounded-md border font-mono text-[8.5px]',
                      reached ? 'border-[#7cf29b]/30 bg-[#7cf29b]/10 text-[#7cf29b]' : 'border-white/[0.08] bg-white/[0.03] text-[#64748b]',
                    )}
                  >
                    {reached ? <Check size={9} /> : index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className={cx('text-[11.5px]', reached ? 'text-[#dbe5f1]' : 'text-[#71829a]')}>{item.name}</div>
                    <div className="truncate text-[9.5px] text-[#586980]">{item.blurb}</div>
                  </div>
                  <span className="font-mono text-[8.5px] text-[#4c5d72]">{item.min} XP</span>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <section className="mt-4">
        <div className="flex items-center gap-2">
          <Trophy size={14} className="text-[#fbbf24]" />
          <h2 className="font-display text-[15px] font-semibold text-[#eef6ff]">Badges</h2>
          <span className="ml-auto font-mono text-[9px] text-[#586980]">{earnedCount} of {badges.length} earned</span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={cx(
                'card relative overflow-hidden p-3.5',
                badge.earned ? 'border-[#7cf29b]/25' : 'opacity-60',
              )}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={cx(
                    'grid h-8 w-8 shrink-0 place-items-center rounded-lg border',
                    badge.earned
                      ? 'border-[#7cf29b]/30 bg-[#7cf29b]/10 text-[#7cf29b]'
                      : 'border-white/[0.08] bg-white/[0.03] text-[#64748b]',
                  )}
                >
                  {badge.earned ? <badge.icon size={15} /> : <Lock size={13} />}
                </span>
                <div className="min-w-0">
                  <div className="text-[11.5px] font-medium text-[#dbe5f1]">{badge.title}</div>
                  <div className="mt-0.5 text-[10px] leading-relaxed text-[#71829a]">{badge.text}</div>
                </div>
              </div>
              {badge.earned ? <CircleCheck size={13} className="absolute right-2.5 top-2.5 text-[#7cf29b]/60" /> : null}
            </div>
          ))}
        </div>
      </section>

      {allDone ? (
        <div className="mt-6 overflow-hidden rounded-[24px] border border-[#7cf29b]/30 bg-gradient-to-br from-[#7cf29b]/[0.14] via-[#0b111c] to-[#a78bfa]/[0.12] p-6 text-center">
          <GraduationCap size={28} className="mx-auto text-[#7cf29b]" />
          <div className="mt-2 font-mono text-[9px] uppercase tracking-[0.2em] text-[#7cf29b]">course complete</div>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#eef6ff]">You went from zero to merged.</h2>
          <p className="mx-auto mt-2 max-w-xl text-[12px] leading-relaxed text-[#9fb0c4]">
            Every lesson, every lab, every conflict. Keep the cheat sheet bookmarked and go ship something real — then come back and review it yourself.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link to="/playground" className="btn btn-primary btn-sm">
              Keep practising <ArrowRight size={12} />
            </Link>
            <Link to="/cheatsheet" className="btn btn-ghost btn-sm">
              Open the cheat sheet
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-[#7cf29b]/20 bg-[#7cf29b]/[0.04] px-4 py-3.5">
          <Sparkles size={15} className="text-[#7cf29b]" />
          <span className="text-[11.5px] text-[#c3cede]">
            Next up: <span className="text-[#eef6ff]">{nextLesson.title}</span> · {nextLesson.minutes} min · {nextLesson.xp} XP
          </span>
          <Link to={`/learn/${nextLesson.id}`} className="btn btn-primary btn-sm ml-auto">
            Continue <ArrowRight size={12} />
          </Link>
        </div>
      )}

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all progress?"
        footer={
          <>
            <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(false)}>
              Keep my progress
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => {
                reset()
                setConfirmReset(false)
              }}
            >
              <RotateCcw size={12} /> Reset everything
            </button>
          </>
        }
      >
        <p className="text-[12px] leading-relaxed text-[#9fb0c4]">
          This clears XP, completed lessons, quiz answers, badges and the merged/conflict flags. It cannot be undone. Your actual Git repositories and GitHub account are untouched — this only affects the course.
        </p>
      </Modal>
    </div>
  )
}

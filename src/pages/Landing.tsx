import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  GitBranch,
  GitMerge,
  GitPullRequest,
  GraduationCap,
  Rocket,
  Sparkles,
  Sprout,
  TerminalSquare,
  Users,
  Zap,
} from 'lucide-react'
import { allLessons, modules, totalLessons, totalXp } from '../lib/curriculum'
import { useProgress } from '../lib/progress'
import { accentColor, ProgressBar } from '../components/ui'
import { Logo } from '../components/Shell'

const moduleIcons = {
  sprout: Sprout,
  terminal: TerminalSquare,
  branch: GitBranch,
  users: Users,
  sparkles: Sparkles,
  rocket: Rocket,
}

function HeroTerminal() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(closest-side,rgba(124,242,155,0.14),transparent)] blur-2xl" />
      <motion.div
        initial={{ opacity: 0, y: 18, rotate: -1 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative card overflow-hidden !rounded-2xl"
      >
        <div className="flex items-center gap-2 border-b border-white/[0.07] px-3.5 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#fb7185]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#7cf29b]/80" />
          <span className="ml-2 font-mono text-[9.5px] text-[#64748b]">~/zero-to-git</span>
          <span className="ml-auto flex items-center gap-1 rounded-full border border-[#7cf29b]/25 bg-[#7cf29b]/[0.07] px-1.5 py-0.5 font-mono text-[8px] text-[#7cf29b]">
            <span className="h-1 w-1 rounded-full bg-[#7cf29b]" /> live simulator
          </span>
        </div>
        <div className="term !rounded-none !border-0 !bg-transparent px-3.5 py-3 text-[10.5px]">
          <div className="t-muted">Welcome to your first repository.</div>
          <div className="mt-2">
            <span className="term-prompt">you@zero ~/zero-to-git $</span> <span className="text-[#eef5ff]">git init</span>
          </div>
          <div className="t-success">Initialized empty Git repository in ~/zero-to-git/.git/</div>
          <div className="mt-1.5">
            <span className="term-prompt">you@zero ~/zero-to-git $</span> <span className="text-[#eef5ff]">git add .</span>
          </div>
          <div className="mt-1.5">
            <span className="term-prompt">you@zero ~/zero-to-git $</span>{' '}
            <span className="text-[#eef5ff]">git commit -m &quot;Start the journey&quot;</span>
          </div>
          <div className="t-accent">[main (root-commit) a1b2c3d] Start the journey</div>
          <div className="t-muted"> 3 files changed, 24 insertions(+)</div>
          <div className="mt-1.5">
            <span className="term-prompt">you@zero ~/zero-to-git $</span> <span className="text-[#eef5ff]">git switch -c feature/hero</span>
          </div>
          <div className="t-success">Switched to a new branch &apos;feature/hero&apos;</div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="term-prompt">you@zero ~/zero-to-git $</span>
            <span className="caret" />
          </div>
        </div>

        <div className="border-t border-white/[0.07] bg-white/[0.015] px-3 pb-3 pt-2">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#586980]">history</span>
            <span className="ml-auto chip chip-mint !text-[8px]">main</span>
            <span className="chip chip-violet !text-[8px]">feature/hero</span>
          </div>
          <svg viewBox="0 0 400 74" className="mt-1.5 w-full">
            <path d="M24 50 H376" stroke="#5eead4" strokeWidth="1.6" opacity="0.55" />
            <path d="M170 50 C188 50 188 20 212 20 H300" stroke="#a78bfa" strokeWidth="1.6" fill="none" strokeDasharray="4 3" opacity="0.85" />
            {[
              { x: 24, y: 50, c: '#5eead4' },
              { x: 98, y: 50, c: '#5eead4' },
              { x: 170, y: 50, c: '#5eead4' },
              { x: 212, y: 20, c: '#a78bfa' },
              { x: 300, y: 20, c: '#a78bfa' },
            ].map((n, i) => (
              <circle key={i} cx={n.x} cy={n.y} r="4.5" fill={n.c} stroke="#0b111c" strokeWidth="2" />
            ))}
            <circle cx="376" cy="50" r="5.5" fill="none" stroke="#7cf29b" strokeWidth="1.4" opacity="0.5" />
            <text x="24" y="67" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 7, fill: '#64748b' }}>init</text>
            <text x="300" y="12" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 7, fill: '#c4b5fd' }}>your branch</text>
            <text x="336" y="67" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 7, fill: '#7cf29b' }}>merge</text>
          </svg>
        </div>
      </motion.div>

      <div className="float-chip left-[-14px] top-[42%] hidden sm:flex" style={{ animationDelay: '0.4s' }}>
        <span className="h-1.5 w-1.5 rounded-full bg-[#7cf29b]" /> 3 files staged
      </div>
      <div className="float-chip bottom-[-16px] right-4 hidden sm:flex" style={{ animationDelay: '1.2s' }}>
        <GitMerge size={11} className="text-[#a78bfa]" /> merge conflict resolved
      </div>
      <div className="float-chip right-[-10px] top-[14%] hidden md:flex" style={{ animationDelay: '0.9s' }}>
        <Zap size={11} className="text-[#fbbf24]" /> +60 XP
      </div>
    </div>
  )
}

export function Landing() {
  const { progress, level } = useProgress()
  const nextLesson = allLessons.find((lesson) => !progress.completed[lesson.id]) ?? allLessons[0]
  const started = Object.keys(progress.completed).length > 0
  const donePct = Object.keys(progress.completed).length / totalLessons

  return (
    <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <header className="flex items-center gap-4 py-5">
        <Link to="/" aria-label="Home">
          <Logo />
        </Link>
        <nav className="ml-auto hidden items-center gap-5 text-[12px] text-[#8fa0b6] md:flex">
          <button
            type="button"
            onClick={() => document.getElementById('curriculum')?.scrollIntoView({ behavior: 'smooth' })}
            className="transition-colors hover:text-[#eef6ff]"
          >
            Curriculum
          </button>
          <Link to="/playground" className="transition-colors hover:text-[#eef6ff]">Playground</Link>
          <Link to="/github" className="transition-colors hover:text-[#eef6ff]">PR lab</Link>
          <Link to="/cheatsheet" className="transition-colors hover:text-[#eef6ff]">Cheat sheet</Link>
        </nav>
        <Link to={`/learn/${nextLesson.id}`} className="btn btn-primary btn-sm ml-auto md:ml-0">
          {started ? 'Continue' : 'Start learning'} <ArrowRight size={12} />
        </Link>
      </header>

      <section className="pb-16 pt-8 sm:pt-12 lg:pb-24">
        <div className="hero-grid">
          <div>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#7cf29b]/25 bg-[#7cf29b]/[0.06] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#7cf29b]">
                <Sparkles size={11} /> interactive · no install · runs in your browser
              </span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="hero-title mt-5"
            >
              Git, without
              <br />
              the mystery.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="mt-5 max-w-[34rem] text-[15px] leading-relaxed text-[#9fb0c4]"
            >
              A guided, visual course that takes you from “what is a repository?” to opening, reviewing and merging a real pull request. Type real commands. Watch a real Git engine respond. Nothing to install, nothing you can break.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18 }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <Link to={`/learn/${nextLesson.id}`} className="btn btn-primary btn-lg">
                {started ? `Continue: ${nextLesson.title}` : 'Start from absolute zero'} <ArrowRight size={15} />
              </Link>
              <Link to="/playground" className="btn btn-ghost btn-lg">
                <TerminalSquare size={15} /> Try the playground
              </Link>
            </motion.div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
              {[
                { value: modules.length, label: 'modules' },
                { value: totalLessons, label: 'lessons' },
                { value: totalXp, label: 'XP' },
                { value: '0', label: 'installs' },
              ].map((stat) => (
                <div key={stat.label} className="flex items-baseline gap-1.5">
                  <span className="font-display text-xl font-semibold text-[#eef6ff]">{stat.value}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#586980]">{stat.label}</span>
                </div>
              ))}
              {started ? (
                <div className="flex min-w-[160px] items-center gap-2">
                  <ProgressBar value={donePct} className="w-24" />
                  <span className="font-mono text-[9px] text-[#7cf29b]">{Math.round(donePct * 100)}%</span>
                </div>
              ) : null}
            </div>
          </div>

          <HeroTerminal />
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-12 lg:py-16">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: TerminalSquare,
              title: 'A real Git engine',
              text: 'Not a slideshow. Commits, branches, merges, remotes, stashes and conflicts are modelled in the browser — and every lesson is verified by tests.',
              tone: '#7cf29b',
            },
            {
              icon: GitBranch,
              title: 'See what Git sees',
              text: 'A live commit graph, a file tree and a terminal sit next to every lesson. Commands change the picture instantly, so the mental model sticks.',
              tone: '#a78bfa',
            },
            {
              icon: GitPullRequest,
              title: 'Practice the whole workflow',
              text: 'Open a pull request, read the diff, leave a review, resolve a conflict and merge — in a GitHub-style simulator with zero consequences.',
              tone: '#67e8f9',
            },
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              className="card p-5"
            >
              <span className="feature-icon" style={{ color: feature.tone }}>
                <feature.icon size={18} />
              </span>
              <h3 className="mt-4 font-display text-[15px] font-semibold text-[#eef6ff]">{feature.title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#8fa0b6]">{feature.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="curriculum" className="scroll-mt-8 border-t border-white/[0.06] py-12 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-2">the whole path</div>
            <h2 className="section-title">Six modules. Zero hand-waving.</h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-[#8fa0b6]">
              Start at the save-point problem, finish by shipping a feature on a team repo. Every module ends with something you can actually do.
            </p>
          </div>
          <Link to="/learn" className="btn btn-ghost btn-sm">
            See all lessons <ChevronRight size={13} />
          </Link>
        </div>

        <div className="mt-7 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((module, index) => {
            const Icon = moduleIcons[module.icon]
            const done = module.lessons.filter((lesson) => progress.completed[lesson.id]).length
            const minutes = module.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0)
            return (
              <motion.div
                key={module.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: index * 0.04 }}
              >
                <Link
                  to={`/learn/${module.lessons[0].id}`}
                  className="module-card block p-5"
                  style={{ '--accent': accentColor(module.accent) } as CSSProperties}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border"
                      style={{
                        color: accentColor(module.accent),
                        borderColor: `${accentColor(module.accent)}33`,
                        background: `${accentColor(module.accent)}12`,
                      }}
                    >
                      <Icon size={17} />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-[#64748b]">module {module.code}</div>
                      <h3 className="font-display text-[15px] font-semibold text-[#eef6ff]">{module.title}</h3>
                    </div>
                    <span className="ml-auto font-mono text-[9px] text-[#586980]">{minutes}m</span>
                  </div>
                  <p className="mt-3 min-h-[54px] text-[12px] leading-relaxed text-[#9fb0c4]">{module.description}</p>
                  <div className="mt-3 flex items-center gap-2 border-t border-white/[0.06] pt-3">
                    <span className="font-mono text-[9px] text-[#64748b]">
                      {done}/{module.lessons.length} lessons
                    </span>
                    <ProgressBar value={done / module.lessons.length} className="w-16" />
                    <span className="ml-auto flex items-center gap-1 text-[10px]" style={{ color: accentColor(module.accent) }}>
                      Open <ArrowRight size={10} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-12 lg:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <div className="eyebrow mb-2">built for beginners</div>
            <h2 className="section-title">No assumptions. No jargon walls.</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-[#9fb0c4]">
              Every lesson starts with the problem, not the command. You will always know why a step exists before you are asked to type it.
            </p>
            <ul className="mt-5 space-y-2.5">
              {[
                'Plain-language definitions of every term, right where it appears',
                'A hint for every task, and a full solution when you want one',
                'A reset button on every lab — mistakes are genuinely free',
                'Progress saved locally, so you can close the tab and come back',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-[#b9c6d8]">
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#7cf29b]/12">
                    <Check size={9} className="text-[#7cf29b]" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="card relative overflow-hidden p-0">
            <div className="border-b border-white/[0.07] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-lg bg-[#7cf29b]/10 text-[#7cf29b]">
                  <GraduationCap size={12} />
                </span>
                <span className="font-display text-[12px] font-semibold text-[#eef6ff]">Your turn</span>
                <span className="ml-auto chip chip-mint !text-[8px]">2 / 4 tasks</span>
              </div>
            </div>
            <div className="space-y-1 px-3 py-2.5">
              {[
                { label: 'Create and switch to feature/about', done: true },
                { label: 'Add about.md and commit it', done: true },
                { label: 'Switch back to main', done: false },
                { label: 'Working tree is clean', done: false },
              ].map((task) => (
                <div key={task.label} className="flex items-center gap-2 rounded-md px-1.5 py-1">
                  <span className={task.done ? 'task-circle done' : 'task-circle'}>
                    {task.done ? <Check size={9} className="text-[#7cf29b]" /> : null}
                  </span>
                  <span className={`text-[11px] ${task.done ? 'text-[#7a8ba1] line-through' : 'text-[#c3cede]'}`}>{task.label}</span>
                </div>
              ))}
            </div>
            <div className="mx-3 mb-3 rounded-xl border border-white/[0.07] bg-[#060a10] p-2.5 font-mono text-[9.5px] leading-relaxed">
              <div><span className="text-[#7cf29b]">$</span> <span className="text-[#eef5ff]">git switch main</span></div>
              <div className="text-[#7cf29b]">Switched to branch &apos;main&apos;</div>
              <div className="text-[#64748b]">Your changes are now on the branch you left.</div>
            </div>
            <div className="flex items-center gap-2 border-t border-white/[0.07] px-4 py-2.5">
              <span className="font-mono text-[8.5px] text-[#586980]">about.md exists only on feature/about</span>
              <span className="ml-auto flex items-center gap-1 font-mono text-[8.5px] text-[#7cf29b]">
                <Rocket size={10} /> +50 XP
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.06] py-12 lg:py-16">
        <div className="eyebrow mb-2">how it teaches</div>
        <h2 className="section-title max-w-2xl">A course that behaves like a good pair programmer.</h2>
        <div className="mt-7">
          {[
            {
              n: '01',
              title: 'Concrete before abstract',
              text: 'You meet a messy folder of “final_v2” files before anyone says “distributed version control”. The problem comes first, the vocabulary second.',
            },
            {
              n: '02',
              title: 'Every command changes something',
              text: 'Type git commit and a node appears in the graph. Type git merge and two lines join. The feedback is visual, immediate and honest.',
            },
            {
              n: '03',
              title: 'The hard parts are safe to rehearse',
              text: 'Conflicts, reset --hard, detached HEAD, a rejected push. You will meet each one in a sandbox before you meet it at work.',
            },
            {
              n: '04',
              title: 'You leave with a workflow',
              text: 'Not trivia. Pull, branch, commit small, push, open a PR, review, merge, repeat. The same loop every healthy team uses.',
            },
          ].map((row) => (
            <div key={row.n} className="principle-row">
              <span className="font-mono text-[11px] text-[#4c5d72]">{row.n}</span>
              <span className="font-display text-[14px] font-medium text-[#eef6ff]">{row.title}</span>
              <span className="principle-desc text-[12.5px] leading-relaxed text-[#8fa0b6]">{row.text}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="pb-16">
        <div className="relative overflow-hidden rounded-[28px] border border-[#7cf29b]/20 bg-gradient-to-br from-[#7cf29b]/[0.1] via-[#0b111c] to-[#a78bfa]/[0.1] px-6 py-10 text-center sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(500px_220px_at_50%_0%,rgba(124,242,155,0.14),transparent_70%)]" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#9fb0c4]">
              <Zap size={10} className="text-[#7cf29b]" /> level {level.index + 1} · {level.name}
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-[clamp(1.7rem,4vw,2.6rem)] font-semibold leading-[1.08] tracking-tight">
              The best time to learn Git was yesterday.
              <br />
              <span className="text-gradient">The second best is right now.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[13px] leading-relaxed text-[#9fb0c4]">
              Start with the save-point problem. Twenty-one lessons later, you will be opening pull requests with confidence.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to={`/learn/${nextLesson.id}`} className="btn btn-primary btn-lg">
                {started ? 'Pick up where you left off' : 'Begin lesson one'} <ArrowRight size={15} />
              </Link>
              <Link to="/cheatsheet" className="btn btn-ghost">
                <BookOpen size={14} /> Keep the cheat sheet open
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="flex flex-wrap items-center gap-4 border-t border-white/[0.06] py-6 text-[10.5px] text-[#586980]">
        <Logo small />
        <span>Runs entirely in your browser. Progress is saved locally.</span>
        <nav className="ml-auto flex flex-wrap gap-4">
          <Link to="/learn" className="hover:text-[#c3cede]">Learn</Link>
          <Link to="/playground" className="hover:text-[#c3cede]">Playground</Link>
          <Link to="/github" className="hover:text-[#c3cede]">PR lab</Link>
          <Link to="/conflict" className="hover:text-[#c3cede]">Conflict lab</Link>
          <Link to="/cheatsheet" className="hover:text-[#c3cede]">Cheat sheet</Link>
        </nav>
      </footer>
    </div>
  )
}

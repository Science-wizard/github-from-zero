# 🚀 GitHub From Zero

### From “what is a repository?” to merging your first pull request.

**▶ [Open the live course](https://science-wizard.github.io/github-from-zero/)** — no install, no sign-up.

**GitHub From Zero** is an interactive, browser-based course that teaches Git and GitHub the way they are actually used: by typing commands, watching a real Git engine respond, and shipping work through a pull request.

No installs. No slideshows. No risk of breaking a real repository.

- **21 short lessons** across **6 modules**
- A **working Git simulator** — commits, branches, merges, remotes, stashes, resets, rebases and conflicts
- A live **commit graph**, file tree, staging panel and terminal in every lab
- A **GitHub-style pull request lab** where you open, review and merge a PR
- A **conflict lab** that makes merge markers feel routine instead of scary
- A searchable **cheat sheet**, XP/levels/badges, and progress stored locally

---

## 🧠 Why this exists

Most Git tutorials start with a list of commands. Beginners copy them, they work, and nothing sticks.

This project starts with the problem each command solves:

1. **Understand** — what the concept means.
2. **Why** — the engineering problem it removes.
3. **Visualise** — a graph, a diff, a file tree, a terminal.
4. **Practise** — run the real command in a safe simulator.
5. **Prove it** — complete a checklist that is verified by the engine, not by a “next” button.

The goal is not memorising commands. It is being able to look at a repository and know what is going on.

---

## ✨ What is inside

| Page | What it does |
| --- | --- |
| **Landing** | The pitch, the path and a live animated terminal demo |
| **Learn** | The full six-module curriculum, with progress and next-up lesson |
| **Lesson player** | Explanations, diagrams, quizzes, a command lab and a completion checklist |
| **Playground** | A freeform sandbox with presets for status, branching, remotes, stash, undo and rebase |
| **PR lab** | A GitHub pull request simulator: open, read the diff, approve, merge |
| **Conflict lab** | Resolve a real two-file conflict and commit the merge |
| **Cheat sheet** | 50+ commands grouped by intent, with search and copy-to-clipboard |
| **Progress** | XP, levels, streaks, module breakdown and eight badges |

Everything runs in the browser. Lesson progress, XP, quiz answers and lab flags live in `localStorage`, so they survive a refresh — but not a cleared cache.

---

## 🗺️ The path

### 01 · Getting Started — *the ideas before the commands*
The save-point problem · Git vs GitHub · your first repository · the three trees.

### 02 · Git Fundamentals — *the daily loop*
Reading `git status` · staging deliberately · commits with a story · history and diffs · remotes, push, fetch and pull.

### 03 · Branching — *parallel timelines*
What a branch really is · create, switch, repeat · fast-forward merges · merge commits when histories diverge.

### 04 · Collaboration — *working with other humans*
How teams share code · pull requests as a review gate · review, revise, merge.

### 05 · Advanced Git — *repair and rewrite*
Merge conflicts · stash · reset, revert and reflog · rebase.

### 06 · The Hackathon — *put it all together*
A simulated team, a live repository and a feature to ship from branch to merged PR.

---

## 🛠️ Run it locally

You need **Node.js 20+** and npm.

```bash
git clone https://github.com/Science-wizard/github-from-zero.git
cd github-from-zero
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Scripts

```bash
npm run dev       # start the dev server
npm run build     # type-check and build to docs/
npm run preview   # serve the production build
npm test          # run the simulator and curriculum tests
```

The production build uses relative asset paths (`base: './'`) and `HashRouter`, then writes to `docs/`. That folder is committed and served by GitHub Pages from `main` / `docs`, so the live site needs no server rewrites or deploy branch.

---

## 🔬 How the simulator works

The interesting part is that the labs are not scripted animations. `src/lib/git.ts` is a small Git engine:

- repositories, commits, branches, `HEAD`, remotes and tracking branches
- an index, a working tree and conflict state
- `init`, `status`, `add`, `commit`, `log`, `diff`, `branch`, `switch` / `checkout`
- `merge`, `push`, `fetch`, `pull`, `clone`, `remote`
- `stash`, `reset`, `revert`, `rebase`, `restore`, `rm`
- conflict markers, merge commits, fast-forwards, detached `HEAD`, `HEAD~n` and `HEAD^n`
- realistic output, including the failures — a push that is rejected, a merge that stops, a commit with nothing staged

Lesson tasks are declarative checks (`src/lib/checks.ts`) evaluated against the resulting repository state. There is no hidden “correct answer” button: if the graph and the files are right, the task is done. Every lesson’s official solution is also run in the test suite, so the curriculum cannot silently drift out of sync with the engine.

The UI is built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **framer-motion** and **lucide-react**.

```
src/
  lib/
    git.ts             the Git engine
    checks.ts          declarative task validation
    scenarios.ts       starting repository states
    curriculum.ts      modules, lessons, navigation
    progress.tsx       XP, levels, streaks, flags, localStorage
    lessons/           module1.ts … module6.ts
  components/
    Terminal.tsx       the interactive shell
    GitGraph.tsx       the live commit graph
    FilePanel.tsx      working tree / staging area
    Lab.tsx            scenario + terminal + graph + checklist
    visuals.tsx        the concept diagrams
    ui.tsx             shared primitives
  pages/               Landing, Learn, Lesson, Playground, PullRequestLab,
                       ConflictLab, Cheatsheet, Progress
```

---

## ✅ Tests

```bash
npm test
```

The suite covers the engine (staging, merges, conflicts, remotes, stash, reset, rebase, revert) and the curriculum (every lesson is solvable with its published solution). Run it before opening a pull request.

---

## 🤝 Contributing

Contributions are welcome — especially from people who just learned the thing and remember what confused them.

Useful contributions:

- clearer explanations, better analogies, fewer assumptions
- new diagrams or visual explanations
- extra lab tasks and the checks to verify them
- accessibility, keyboard and mobile improvements
- bug reports with the exact commands that reproduce the problem

### Workflow

1. Fork the repository.
2. Clone your fork.
3. Create a feature branch: `git switch -c feature/short-name`.
4. Make the change.
5. Run `npm test` and `npm run build`.
6. Commit with a clear message and push the branch.
7. Open a pull request describing the change and how you verified it.

Please keep pull requests focused. One idea per PR is easier to review — and it is the same advice the course gives.

---

## 📜 License

MIT. Use it, remix it, teach with it.

---

## ⭐ Support

If this made Git click, star the repository and send it to someone who is about to attend their first hackathon.

**Happy learning. Happy building. Happy collaborating.** 🚀

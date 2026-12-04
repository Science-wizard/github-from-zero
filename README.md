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

## 🗺️ The full roadmap

The original six-module roadmap is the spine of the course. Every item below is taught in a lesson, practised in a lab, or explained as a real-world step the browser simulator cannot perform.

### 01 · Getting Started — *the ideas before the commands*
- **What is Git?** → lessons 1-1 and 1-2
- **What is GitHub?** → lesson 1-2
- **Git vs GitHub** → lesson 1-2
- **What is version control?** → lesson 1-1
- **Understanding repositories** → lesson 1-3
- **Creating your first GitHub repository** → lesson 1-3 (local repository) and 2-5 (connect it to GitHub and push)

### 02 · Git Fundamentals — *the daily loop*
- **Installing and configuring Git** → lesson 1-2 (configuration lab); installation is a real-world step, see the note below
- **Cloning repositories** → lesson 4-1
- **Understanding local and remote repositories** → lesson 2-5
- **Git status** → lesson 2-1
- **Working directory and staging area** → lessons 1-4 and 2-2
- **Git add** → lesson 2-2
- **Git commit** → lesson 2-3
- **Git push** → lesson 2-5
- **Git pull** → lesson 2-5
- **Git fetch** → lesson 2-5

### 03 · Branching — *parallel timelines*
- **What are branches?** → lesson 3-1
- **Understanding the main branch** → lesson 3-1
- **Creating branches** → lesson 3-2
- **Switching between branches** → lesson 3-2
- **Naming conventions** → lesson 3-2
- **Deleting branches** → lesson 3-3
- **Keeping branches synchronised** → lesson 2-5 and the capstone in 6-1

### 04 · Collaboration — *working with other humans*
- **Inviting collaborators** → lesson 4-1 (explained; see the note below)
- **Cloning shared repositories** → lesson 4-1
- **Creating feature branches** → lessons 4-1 and 4-2
- **Submitting pull requests** → lesson 4-2 and the PR lab
- **Reviewing code** → lesson 4-3 and the PR lab
- **Requesting changes** → lesson 4-3
- **Approving pull requests** → lesson 4-3 and the PR lab
- **Merging contributions** → lesson 4-3 and the PR lab

### 05 · Advanced Git — *repair and rewrite*
- **Understanding merge conflicts** → lesson 5-1
- **Resolving merge conflicts** → lesson 5-1 and the Conflict lab
- **Git stash** → lesson 5-2
- **Git reset** → lesson 5-3
- **Git revert** → lesson 5-3
- **Git rebase** → lesson 5-4
- **Understanding Git history** → lessons 2-4 and 5-3 (including `git reflog`)

### 06 · Real-World Hackathon Workflow — *put it all together*
- **Organising a development team** → lesson 6-1
- **Assigning responsibilities** → lesson 6-1
- **Creating feature branches** → lesson 6-1
- **Managing parallel development** → lesson 6-1
- **Reviewing teammates’ contributions** → lessons 4-3 and 6-1, plus the PR lab
- **Synchronising repositories** → lesson 6-1 (`git pull`, `git push`)
- **Resolving conflicts** → lessons 5-1 and 6-1, plus the Conflict lab
- **Preparing the final submission** → lesson 6-1

### What the browser cannot do

Three roadmap steps are real-world actions, not simulator commands. The course explains them, but you perform them on your own machine:

- **Installing Git** → lesson 1-2 covers configuration; install Git from [git-scm.com/downloads](https://git-scm.com/downloads).
- **Creating a repository on github.com** → lesson 2-5 shows `git remote add` and `git push`; the simulator uses a local remote.
- **Inviting collaborators** → lesson 4-1 explains collaborator access versus forks; on GitHub it lives under **Settings → Collaborators**.

Everything else in the roadmap is interactive.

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

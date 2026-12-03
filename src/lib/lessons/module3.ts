import type { Module } from '../lesson-types'
import {
  scenarioBranch,
  scenarioFastForward,
  scenarioMergeCommit,
  scenarioSwitch,
} from '../scenarios'

export const module3: Module = {
  id: 3,
  code: '03',
  title: 'Branching',
  subtitle: 'Parallel universes, cheap',
  description:
    'Branches let you build features, fix bugs and experiment without touching the version that works. This is where Git starts to feel powerful.',
  accent: 'violet',
  icon: 'branch',
  lessons: [
    {
      id: '3-1',
      moduleId: 3,
      title: 'Branches are parallel universes',
      tagline: 'A branch is a movable name — not a copy of your project.',
      minutes: 7,
      xp: 50,
      blocks: [
        {
          type: 'lead',
          text: 'A branch is one of the cheapest things in software: a movable label pointing at a commit. Creating one costs almost nothing.',
        },
        { type: 'visual', name: 'branch-model', caption: 'Two branches grow from the same history, then meet again.' },
        {
          type: 'p',
          text: 'When you commit, the current branch label moves forward to the new commit. That is all a branch is: a pointer that follows your work. The commits themselves never move.',
        },
        {
          type: 'p',
          text: '`main` is the default branch name on GitHub. It usually holds the version that is deployed or ready to ship. You do new work on a separate branch, then merge it back when it is ready.',
        },
        {
          type: 'callout',
          tone: 'why',
          title: 'Why branches exist',
          text: 'Imagine three people editing the same files at once. Branches give each person a safe line of work, and pull requests give the team a place to compare and approve before anything lands on main.',
        },
        {
          type: 'commandList',
          items: [
            { cmd: 'git branch', what: 'List branches (the current one has a *)' },
            { cmd: 'git switch -c feature/about', what: 'Create a branch and switch to it' },
            { cmd: 'git switch main', what: 'Move back to main' },
            { cmd: 'git branch -d feature/about', what: 'Delete a merged branch' },
          ],
        },
        {
          type: 'quiz',
          flagKey: 'quiz:3-1',
          question: 'When you create a branch, what happens to your files?',
          options: [
            'Git copies every file into a new folder',
            'Nothing — Git just creates a new pointer',
            'Your files are uploaded to GitHub',
            'Your current branch is deleted',
          ],
          answer: 1,
          explain: 'Branches are labels on commits. No files are copied.',
        },
      ],
      lab: {
        scenario: scenarioBranch,
        intro: 'Three commits on main. Create a branch for a small About page, then build it.',
        hints: ['git branch', 'git switch -c feature/about', 'Use Files → New file: about.md', 'git add about.md', 'git commit -m "Add about page"'],
        tasks: [
          { label: 'List the existing branches', check: { type: 'command', text: 'git branch' }, hint: 'git branch' },
          {
            label: 'Create and switch to feature/about',
            check: { type: 'branchExists', name: 'feature/about' },
            hint: 'git switch -c feature/about',
          },
          {
            label: 'Add about.md and commit it on the branch',
            check: { type: 'commits', atLeast: 4, branch: 'feature/about' },
            hint: 'Create about.md in Files, then git add . && git commit -m "Add about page"',
          },
          { label: 'Working tree is clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: [
          'git branch',
          'git switch -c feature/about',
          'touch about.md',
          'git add about.md',
          'git commit -m "Add about page"',
        ],
      },
    },
    {
      id: '3-2',
      moduleId: 3,
      title: 'Create, switch, repeat',
      tagline: 'Moving between branches changes the files underneath you.',
      minutes: 8,
      xp: 60,
      blocks: [
        {
          type: 'lead',
          text: 'Switching branches is like changing timelines: Git rewrites your working files to match the latest commit on that branch.',
        },
        {
          type: 'code',
          code: 'git switch -c feature/nav   # create + move\n# ...edit, add, commit...\ngit switch main              # files snap back to main\ngit switch feature/nav       # and forward again',
        },
        {
          type: 'p',
          text: 'A file that exists only on `feature/nav` disappears when you switch to `main`. It is not deleted — it is waiting on the other branch. Switch back and it returns.',
        },
        {
          type: 'callout',
          tone: 'warn',
          title: 'Commit or stash before switching',
          text: 'If an uncommitted change would be overwritten by the switch, Git refuses to move. That is a safety net. Commit the work, or stash it, then switch.',
        },
        { type: 'h', text: 'Name branches so they explain themselves' },
        {
          type: 'list',
          items: [
            '`feature/pricing-table` — a new capability',
            '`fix/login-redirect` — a bug fix',
            '`docs/setup-guide` — documentation only',
            '`chore/upgrade-deps` — maintenance',
            'Avoid `test`, `stuff`, `new` or your own name alone.',
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'One branch, one job',
          text: 'Small, focused branches are easier to review, easier to test and far less likely to conflict with a teammate.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:3-2',
          question: 'What does `git switch -c feature/nav` do?',
          options: [
            'Creates the branch and switches to it',
            'Deletes the branch',
            'Switches to main',
            'Uploads the branch to GitHub',
          ],
          answer: 0,
          explain: '`-c` means create. `git branch feature/nav` only creates; `git switch feature/nav` only moves.',
        },
      ],
      lab: {
        scenario: scenarioSwitch,
        intro: 'Build a nav bar on a branch, then return to main — and watch the file disappear.',
        hints: ['git switch -c feature/nav', 'Create nav.md in Files', 'git add nav.md', 'git commit -m "Add navigation"', 'git switch main'],
        tasks: [
          {
            label: 'Create and switch to feature/nav',
            check: { type: 'branchExists', name: 'feature/nav' },
            hint: 'git switch -c feature/nav',
          },
          {
            label: 'Add nav.md and commit it on the branch',
            check: { type: 'commits', atLeast: 3, branch: 'feature/nav' },
            hint: 'Files → New file nav.md, then stage and commit',
          },
          {
            label: 'Switch back to main',
            check: { type: 'onBranch', name: 'main' },
            hint: 'git switch main',
          },
          {
            label: 'Confirm nav.md is not on main',
            check: { type: 'fileMissing', path: 'nav.md' },
            hint: 'Look at the Files tab after switching.',
          },
          { label: 'Working tree is clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: [
          'git switch -c feature/nav',
          'touch nav.md',
          'git add nav.md',
          'git commit -m "Add navigation"',
          'git switch main',
          'git status',
        ],
      },
    },
    {
      id: '3-3',
      moduleId: 3,
      title: 'Merging: the fast-forward',
      tagline: 'Landing a branch that is ahead of main.',
      minutes: 8,
      xp: 60,
      blocks: [
        {
          type: 'lead',
          text: 'Merging combines the work of one branch into another. The simplest kind is a fast-forward: main has not moved, so Git just slides the label forward.',
        },
        { type: 'visual', name: 'merge-ff', caption: 'No new commit is needed — main simply catches up.' },
        {
          type: 'callout',
          tone: 'warn',
          title: 'Merge direction matters',
          text: '`git merge` always merges **into the branch you are currently on**. To bring `feature/footer` into main: switch to main first, then run `git merge feature/footer`.',
        },
        {
          type: 'code',
          code: 'git switch main\ngit merge feature/footer\n# Fast-forward — main now points at the same commit',
        },
        {
          type: 'p',
          text: 'Once a branch is fully merged, it has done its job. Delete it to keep the branch list readable: `git branch -d feature/footer`. The commits stay; only the label disappears.',
        },
        {
          type: 'callout',
          tone: 'info',
          title: 'What if main has moved too?',
          text: 'Then Git cannot simply slide forward. It creates a merge commit instead — you will meet that in the next lesson.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:3-3',
          question: 'If you run `git merge feature/footer` while on `main`, which branch receives the work?',
          options: ['feature/footer', 'main', 'Both are deleted', 'A new branch is created'],
          answer: 1,
          explain: 'You merge into the current branch. Always switch to the destination first.',
        },
      ],
      lab: {
        scenario: scenarioFastForward,
        intro: 'feature/footer is one commit ahead of main. Merge it, then clean up the label.',
        hints: ['git switch main', 'git merge feature/footer', 'git status', 'git branch -d feature/footer'],
        tasks: [
          {
            label: 'Merge feature/footer into main',
            check: { type: 'merged', branch: 'feature/footer' },
            hint: 'git switch main && git merge feature/footer',
          },
          { label: 'Check the result', check: { type: 'command', text: 'git status' }, hint: 'git status' },
          {
            label: 'Delete the merged branch',
            check: { type: 'branchMissing', name: 'feature/footer' },
            hint: 'git branch -d feature/footer',
          },
          { label: 'Working tree is clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: ['git switch main', 'git merge feature/footer', 'git status', 'git branch -d feature/footer'],
      },
    },
    {
      id: '3-4',
      moduleId: 3,
      title: 'Merge commits: when histories diverge',
      tagline: 'Both branches moved. Git joins them with a commit that has two parents.',
      minutes: 9,
      xp: 70,
      blocks: [
        {
          type: 'lead',
          text: 'A fast-forward only works when one branch has not moved. Real teams move in parallel, so Git often needs a merge commit.',
        },
        { type: 'visual', name: 'merge-commit', caption: 'A merge commit joins two lines of history into one.' },
        {
          type: 'p',
          text: 'A merge commit is a normal commit with two parents: the tip of each branch. It does not mean something went wrong. It is Git recording that two lines of work were combined.',
        },
        {
          type: 'code',
          code: 'git switch main\ngit merge feature/pricing\n# Merge made by the ort strategy.\ngit log --oneline --graph --all',
        },
        {
          type: 'callout',
          tone: 'why',
          title: 'No conflicts? Still a merge commit',
          text: 'As long as the two branches changed different lines, Git merges automatically. Conflicts are a separate question: they happen when the same lines were changed.',
        },
        {
          type: 'callout',
          tone: 'engineer',
          title: 'Reading `--graph`',
          text: 'The `*` lines are commits. Where two lines join, you are looking at a merge commit. Your visual graph shows the same shape with nicer curves.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:3-4',
          question: 'How many parents does a merge commit have?',
          options: ['One', 'Two', 'Always three', 'None'],
          answer: 1,
          explain: 'A merge commit joins two branch tips, so it has two parents (occasionally more for an octopus merge).',
        },
      ],
      lab: {
        scenario: scenarioMergeCommit,
        intro: 'Both main and feature/pricing have new commits. Merge them and inspect the two-parent commit.',
        hints: ['git merge feature/pricing', 'git log --oneline --graph --all', 'git status'],
        tasks: [
          {
            label: 'Merge feature/pricing into main',
            check: { type: 'command', text: 'git merge' },
            hint: 'git switch main && git merge feature/pricing',
          },
          {
            label: 'Confirm main now has a merge commit',
            check: { type: 'mergeCommit' },
            hint: 'Run git log --oneline --graph --all and look for the join.',
          },
          {
            label: 'Read the combined history',
            check: { type: 'command', text: '--graph' },
            hint: 'git log --oneline --graph --all',
          },
          { label: 'Working tree is clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: ['git switch main', 'git merge feature/pricing', 'git log --oneline --graph --all', 'git status'],
      },
    },
  ],
}

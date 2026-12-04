import type { Module } from '../lesson-types'
import {
  scenarioCollaboration,
  scenarioPullRequest,
  scenarioReview,
} from '../scenarios'

export const module4: Module = {
  id: 4,
  code: '04',
  title: 'Collaboration',
  subtitle: 'Working with other humans',
  description:
    'Clone a shared repo, work on a branch, open a pull request, review the change and merge it. The workflow behind almost every open-source contribution.',
  accent: 'amber',
  icon: 'users',
  lessons: [
    {
      id: '4-1',
      moduleId: 4,
      title: 'How teams share code',
      tagline: 'Clone, branch, push — the shape of every collaboration.',
      minutes: 9,
      xp: 70,
      blocks: [
        {
          type: 'lead',
          text: 'On a team, the repository on GitHub is the source of truth. Your laptop holds a clone: a full copy with the entire history.',
        },
        {
          type: 'p',
          text: 'A **clone** downloads the repo and connects it to the remote automatically. A **fork** is a copy that lives under your own GitHub account — the usual starting point for open-source contributions you do not have permission to push to.',
        },
        {
          type: 'compare',
          left: {
            title: 'Clone',
            subtitle: 'Copy a repo you have access to',
            tone: 'cyan',
            items: ['git clone <url>', 'Keeps the same remote (origin)', 'You push branches to the same repo', 'Used inside a team'],
          },
          right: {
            title: 'Fork',
            subtitle: 'Your own copy on GitHub',
            tone: 'violet',
            items: ['Click “Fork” on GitHub', 'Your copy becomes origin', 'You open a PR back to the original', 'Used in open source'],
          },
        },
        {
          type: 'p',
          text: 'A third path sits between them: the repository owner adds you as a **collaborator** (on GitHub: **Settings → Collaborators → Add people**). You then have push access and work with branches directly — no fork needed.',
        },
        {
          type: 'code',
          caption: 'The collaboration loop',
          code: 'git clone https://github.com/team/aurora-notes.git\ncd aurora-notes\ngit switch -c feature/hello\n# edit, add, commit\ngit push -u origin feature/hello\n# open a pull request on GitHub',
        },
        {
          type: 'callout',
          tone: 'why',
          title: 'Why branch instead of committing to main?',
          text: 'main stays stable. Your branch can be messy while you work, and the team can review the change before it lands. Everyone gets a safe place to experiment.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Clone early, pull often',
          text: 'Start from the latest version and sync regularly. The longer a branch lives alone, the more likely it is to drift and conflict.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:4-1',
          question: 'What does `git clone` do?',
          options: [
            'Creates an empty repository',
            'Copies a remote repository and its history to your machine',
            'Uploads your commits to GitHub',
            'Deletes a branch',
          ],
          answer: 1,
          explain: 'Clone copies the whole repository, including every commit, and wires up `origin`.',
        },
      ],
      lab: {
        scenario: scenarioCollaboration,
        intro: 'No repository yet. Clone the shared aurora-notes repo, then ship a small branch.',
        hints: [
          'git clone https://github.com/team/aurora-notes.git',
          'git log --oneline',
          'git switch -c feature/hello',
          'git push -u origin feature/hello',
        ],
        tasks: [
          {
            label: 'Clone the shared repository',
            check: { type: 'command', text: 'git clone' },
            hint: 'git clone https://github.com/team/aurora-notes.git',
          },
          {
            label: 'Read the history you just downloaded',
            check: { type: 'command', text: 'git log' },
            hint: 'git log --oneline',
          },
          {
            label: 'Create a feature branch',
            check: { type: 'branchExists', name: 'feature/hello' },
            hint: 'git switch -c feature/hello',
          },
          {
            label: 'Add hello.md and commit it',
            check: { type: 'commits', atLeast: 3 },
            hint: 'Files → New file hello.md, then stage and commit',
          },
          {
            label: 'Push your branch to the team repo',
            check: { type: 'pushed', branch: 'feature/hello' },
            hint: 'git push -u origin feature/hello',
          },
          { label: 'Working tree is clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: [
          'git clone https://github.com/team/aurora-notes.git',
          'git log --oneline',
          'git switch -c feature/hello',
          'touch hello.md',
          'git add hello.md',
          'git commit -m "Add hello page"',
          'git push -u origin feature/hello',
        ],
      },
    },
    {
      id: '4-2',
      moduleId: 4,
      title: 'Pull requests: propose, don’t barge in',
      tagline: 'The review gate between your branch and main.',
      minutes: 10,
      xp: 90,
      blocks: [
        {
          type: 'lead',
          text: 'A pull request says: “Here is my branch. Please review it before it joins main.” It is part conversation, part quality gate, part merge button.',
        },
        { type: 'visual', name: 'pr-flow', caption: 'Branch → push → pull request → review → merge.' },
        {
          type: 'p',
          text: 'On GitHub you push a branch, then open a pull request (often shortened to **PR**). The PR shows a diff of every change, runs automated checks, and invites teammates to comment line by line.',
        },
        { type: 'h', text: 'Anatomy of a good pull request' },
        {
          type: 'list',
          items: [
            'A small, focused change — one feature or one fix',
            'A clear title: “Add empty state to the notes list”',
            'A short description of **what** changed and **why**',
            'Screenshots or a recording for anything visual',
            'A note about how you tested it',
            'No unrelated drive-by edits',
          ],
        },
        {
          type: 'callout',
          tone: 'warn',
          title: 'Never push straight to main on a shared repo',
          text: 'Even if you technically can, it skips review and can break everyone. Branch, push, open a PR. The habit protects the team — including you.',
        },
        {
          type: 'p',
          text: 'Automated checks (CI) run alongside the review: tests, types, linting, preview builds. A red check is not a punishment; it is information arriving early.',
        },
        {
          type: 'cta',
          to: '/github',
          label: 'Open the Pull Request Lab',
          title: 'Do it for real, safely',
          text: 'Open a PR, read the diff, leave a review and merge it — in a full GitHub-style simulator with nothing at stake.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:4-2',
          question: 'What is a pull request actually asking for?',
          options: [
            'Permission to clone a repository',
            'A review and merge of your branch into another branch',
            'A new GitHub account',
            'A backup of your laptop',
          ],
          answer: 1,
          explain: 'A PR proposes a branch for review, then merges it once the team is happy.',
        },
      ],
      lab: {
        scenario: scenarioPullRequest,
        intro: 'Prepare a branch and push it. Then complete the pull request in the PR Lab.',
        hints: [
          'git switch -c feature/intro',
          'Use Files → New file: intro.md',
          'git push -u origin feature/intro',
          'Open the Pull Request Lab from the lesson',
        ],
        tasks: [
          {
            label: 'Create a branch called feature/intro',
            check: { type: 'branchExists', name: 'feature/intro' },
            hint: 'git switch -c feature/intro',
          },
          {
            label: 'Add intro.md and commit it',
            check: { type: 'commits', atLeast: 3 },
            hint: 'Create intro.md in Files, then stage and commit',
          },
          {
            label: 'Push the branch',
            check: { type: 'pushed', branch: 'feature/intro' },
            hint: 'git push -u origin feature/intro',
          },
          {
            label: 'Open, review and merge a pull request in the PR Lab',
            check: { type: 'flag', key: 'pr:merged' },
            hint: 'Open the Pull Request Lab, then follow the mission steps.',
          },
          { label: 'Working tree is clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: [
          'git switch -c feature/intro',
          'touch intro.md',
          'git add intro.md',
          'git commit -m "Add a friendly intro"',
          'git push -u origin feature/intro',
        ],
      },
    },
    {
      id: '4-3',
      moduleId: 4,
      title: 'Review, revise, merge',
      tagline: 'How a good review makes the whole team better.',
      minutes: 8,
      xp: 70,
      blocks: [
        {
          type: 'lead',
          text: 'Code review is not a test you pass or fail. It is a conversation that makes the change — and the team — better.',
        },
        {
          type: 'p',
          text: 'A reviewer can comment, request changes, or approve. Requesting changes is normal and healthy. The author pushes more commits to the same branch, and the pull request updates automatically.',
        },
        { type: 'h', text: 'What reviewers actually look for' },
        {
          type: 'list',
          items: [
            'Does it do what the title says?',
            'Are the edge cases handled — empty, loading, error?',
            'Is it understandable without a meeting?',
            'Are there tests, or a clear reason why not?',
            'Could this be smaller or simpler?',
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Review the code, not the person',
          text: '“This function is hard to follow” is useful. “This is bad” is not. Ask questions before assuming a mistake; context is often missing from the diff.',
        },
        {
          type: 'p',
          text: 'Once approved, press merge. GitHub offers a merge commit, a squash merge (one tidy commit) or a rebase merge (linear history). Teams pick one convention and stick to it.',
        },
        {
          type: 'callout',
          tone: 'engineer',
          title: 'After the merge',
          text: 'Delete the branch, pull main locally, and start the next small branch from the new main. The loop resets cleanly.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:4-3',
          question: 'A reviewer requests changes. What should you do?',
          options: [
            'Open a new repository',
            'Push more commits to the same branch and reply to the comments',
            'Delete main',
            'Force-push and ignore the review',
          ],
          answer: 1,
          explain: 'The PR updates automatically when you push to the same branch. Reply to comments as you go.',
        },
      ],
      lab: {
        scenario: scenarioReview,
        intro: 'feature/review was approved and pushed. Merge it into main and publish the result.',
        hints: ['git switch main', 'git merge feature/review', 'git log --oneline --graph --all', 'git push'],
        tasks: [
          {
            label: 'Merge feature/review into main',
            check: { type: 'merged', branch: 'feature/review' },
            hint: 'git switch main && git merge feature/review',
          },
          {
            label: 'Read the updated history',
            check: { type: 'command', text: '--graph' },
            hint: 'git log --oneline --graph --all',
          },
          {
            label: 'Push the merged main',
            check: { type: 'pushed', branch: 'main' },
            hint: 'git push',
          },
          { label: 'Working tree is clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: ['git switch main', 'git merge feature/review', 'git log --oneline --graph --all', 'git push'],
      },
    },
  ],
}

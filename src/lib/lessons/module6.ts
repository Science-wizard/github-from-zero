import type { Module } from '../lesson-types'
import { scenarioCapstone } from '../scenarios'

export const module6: Module = {
  id: 6,
  code: '06',
  title: 'The Hackathon',
  subtitle: 'Put it all together',
  description:
    'A simulated team, a live remote, a deadline. Sync, branch, build, push, merge — the whole workflow in one mission.',
  accent: 'blue',
  icon: 'rocket',
  lessons: [
    {
      id: '6-1',
      moduleId: 6,
      title: 'Ship it: a team workflow',
      tagline: 'The capstone mission. Everything you have learned, in one loop.',
      minutes: 14,
      xp: 150,
      blocks: [
        {
          type: 'lead',
          text: 'You are on a three-person team. The demo is in two hours. The repo is live, a teammate just pushed, and the dashboard is yours to build.',
        },
        { type: 'visual', name: 'workflow', caption: 'The loop you will repeat for the rest of your career.' },
        {
          type: 'p',
          text: 'This is the real shape of collaborative work: sync with the remote, branch from the latest main, make a small commit, push, open a pull request, get a review, merge, and sync again.',
        },
        { type: 'h', text: 'Your mission' },
        {
          type: 'list',
          ordered: true,
          items: [
            'Pull the teammate’s latest commit into main.',
            'Create a branch called `feature/dashboard`.',
            'Add `dashboard.md` with a short plan.',
            'Commit it with a clear message.',
            'Push the branch to the team repo.',
            'Switch to main, merge the branch, and push again.',
          ],
        },
        {
          type: 'callout',
          tone: 'engineer',
          title: 'Before the first commit: agree on ownership',
          text: 'A team moves faster when everyone knows what they own. Split the work by area — for example dashboard, data and docs — name one owner per area, announce what you are taking in the team chat, and keep a shared checklist. Ownership is not permission to silo; it is permission to stop guessing.',
        },
        {
          type: 'callout',
          tone: 'engineer',
          title: 'The unspoken skill: communication',
          text: 'The commands are the easy part. Good teams also announce what they are working on, keep branches small, review quickly, and never surprise each other with a giant merge at 1 a.m.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'If you get stuck',
          text: 'Run `git status`. Read the branch name and the file lists. Then ask: what is the smallest safe next step? That habit will serve you longer than memorising flags.',
        },
        {
          type: 'callout',
          tone: 'why',
          title: 'Why pull first?',
          text: 'Starting from the latest main means your branch includes your teammate’s work. It reduces conflicts and makes the eventual merge a simple fast-forward.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Final submission checklist',
          text: 'Before you submit: main is green and pushed, the README says how to run the project, no secrets or huge files are committed, the demo data is ready, and every teammate can explain their part. A clean repository is part of the demo.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:6-1',
          question: 'What should you do before starting new work on a team repo?',
          options: [
            'Delete your local repository',
            'Pull the latest changes from the remote',
            'Push directly to main',
            'Create ten branches',
          ],
          answer: 1,
          explain: 'Start from the latest shared state so your work builds on top of everyone else’s.',
        },
      ],
      lab: {
        scenario: scenarioCapstone,
        intro: 'A teammate pushed while you were away. Sync, build the dashboard, and ship it.',
        hints: [
          'git pull',
          'git switch -c feature/dashboard',
          'touch dashboard.md',
          'git push -u origin feature/dashboard',
          'git switch main',
          'git merge feature/dashboard',
          'git push',
        ],
        tasks: [
          {
            label: 'Pull the teammate’s latest commit',
            check: { type: 'command', text: 'git pull' },
            hint: 'git pull',
          },
          {
            label: 'Create feature/dashboard from the latest main',
            check: { type: 'branchExists', name: 'feature/dashboard' },
            hint: 'git switch -c feature/dashboard',
          },
          {
            label: 'Add dashboard.md and commit it',
            check: { type: 'commits', atLeast: 4 },
            hint: 'touch dashboard.md, then git add . && git commit -m "Add dashboard"',
          },
          {
            label: 'Push the feature branch',
            check: { type: 'remoteBranchExists', name: 'feature/dashboard' },
            hint: 'git push -u origin feature/dashboard',
          },
          {
            label: 'Merge the branch into main',
            check: { type: 'merged', branch: 'feature/dashboard' },
            hint: 'git switch main && git merge feature/dashboard',
          },
          {
            label: 'Push the finished main',
            check: { type: 'pushed', branch: 'main' },
            hint: 'git push',
          },
          { label: 'Working tree is clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: [
          'git pull',
          'git switch -c feature/dashboard',
          'touch dashboard.md',
          'git add dashboard.md',
          'git commit -m "Add the dashboard"',
          'git push -u origin feature/dashboard',
          'git switch main',
          'git merge feature/dashboard',
          'git push',
        ],
      },
    },
  ],
}

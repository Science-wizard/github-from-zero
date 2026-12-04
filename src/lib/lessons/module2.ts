import type { Module } from '../lesson-types'
import {
  scenarioAdd,
  scenarioCommit,
  scenarioHistory,
  scenarioRemote,
  scenarioStatus,
} from '../scenarios'

export const module2: Module = {
  id: 2,
  code: '02',
  title: 'Git Fundamentals',
  subtitle: 'The daily loop, mastered',
  description:
    'Status, staging, commits, history and remotes. The five moves you will use in every project for the rest of your career.',
  accent: 'cyan',
  icon: 'terminal',
  lessons: [
    {
      id: '2-1',
      moduleId: 2,
      title: 'Reading git status like a pro',
      tagline: 'The dashboard that tells you exactly where you are.',
      minutes: 7,
      xp: 50,
      blocks: [
        {
          type: 'lead',
          text: 'If you ever feel lost in Git, run `git status`. It is the most useful command in the tool, and it answers in plain English.',
        },
        {
          type: 'p',
          text: 'Status groups your changes into three buckets: **staged** (going into the next commit), **not staged** (changed, but not picked yet) and **untracked** (files Git has never been told to follow).',
        },
        {
          type: 'code',
          caption: 'A typical status report',
          code: 'On branch main\nChanges to be committed:\n        modified:   README.md\n\nChanges not staged for commit:\n        modified:   style.css\n\nUntracked files:\n        notes.md',
        },
        {
          type: 'keyterms',
          items: [
            { term: 'Modified', def: 'A tracked file has changed since the last commit.' },
            { term: 'Untracked', def: 'A file Git has never seen in a commit or the index.' },
            { term: 'Staged', def: 'A change that is queued for the next commit.' },
          ],
        },
        {
          type: 'p',
          text: 'Read the report from top to bottom. The branch name tells you where you are. The sections tell you what is ready, what is not, and what Git is ignoring.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Short mode',
          text: '`git status -s` prints one line per file: `A` added, `M` modified, `D` deleted, `??` untracked. It is faster once you know the letters.',
        },
        {
          type: 'code',
          caption: 'The same report, compact',
          code: 'M  README.md      # staged modification\n M style.css      # unstaged modification\n?? notes.md       # untracked',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:2-1',
          question: 'What does `??` mean in `git status -s`?',
          options: ['A file was deleted', 'A file is untracked', 'A file has a merge conflict', 'A file is staged'],
          answer: 1,
          explain: '`??` marks an untracked file — Git sees it but is not following it yet.',
        },
      ],
      lab: {
        scenario: scenarioStatus,
        intro: 'One edited file and one new file. Read status, then stage the new one.',
        hints: ['git status', 'git status -s', 'git add notes.md'],
        tasks: [
          { label: 'Run the full status report', check: { type: 'command', text: 'git status' }, hint: 'git status' },
          {
            label: 'Try the compact report',
            check: { type: 'command', text: 'git status -s' },
            hint: 'git status -s',
          },
          {
            label: 'Stage the untracked notes file',
            check: { type: 'stagedPath', path: 'notes.md' },
            hint: 'git add notes.md',
          },
        ],
        solution: ['git status', 'git status -s', 'git add notes.md', 'git status -s'],
      },
    },
    {
      id: '2-2',
      moduleId: 2,
      title: 'Staging: choose what goes in',
      tagline: 'A commit is a sentence. `git add` is how you choose the words.',
      minutes: 8,
      xp: 50,
      blocks: [
        {
          type: 'lead',
          text: '`git add` does not save your work. It selects which changes belong in the next snapshot.',
        },
        {
          type: 'p',
          text: 'You can stage one file, several files, everything, or even individual lines inside a file. The more intentionally you stage, the cleaner your history becomes.',
        },
        {
          type: 'commandList',
          items: [
            { cmd: 'git add README.md', what: 'Stage one file' },
            { cmd: 'git add README.md style.css', what: 'Stage two specific files' },
            { cmd: 'git add .', what: 'Stage everything in this folder and below' },
            { cmd: 'git add -A', what: 'Stage all changes, including deletions' },
            { cmd: 'git add -p', what: 'Walk through changes hunk by hunk' },
          ],
        },
        {
          type: 'callout',
          tone: 'warn',
          title: '`git add .` is convenient, not careful',
          text: 'It can stage secrets, giant videos or a stray `.env` file. Run `git status` first, and add a `.gitignore` for anything that should never be committed.',
        },
        {
          type: 'p',
          text: 'Staged changes are still reversible. `git restore --staged <file>` removes a file from the next commit without touching the file on disk. Nothing is permanent until you commit.',
        },
        {
          type: 'callout',
          tone: 'engineer',
          title: 'The pro move: `git add -p`',
          text: 'It shows each chunk of a change and asks whether to stage it. This is how experienced developers keep unrelated edits out of the same commit.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:2-2',
          question: 'Does `git add` permanently save your changes?',
          options: [
            'Yes, it creates a commit',
            'No, it only stages them for the next commit',
            'Yes, it uploads them to GitHub',
            'No, it deletes them',
          ],
          answer: 1,
          explain: 'Staging is temporary. `git commit` is what records the snapshot in history.',
        },
      ],
      lab: {
        scenario: scenarioAdd,
        intro: 'Four changed files. Stage all of them, then check the short status.',
        hints: ['git status', 'git add .', 'git status -s'],
        tasks: [
          { label: 'Take a look at what changed', check: { type: 'command', text: 'git status' }, hint: 'git status' },
          {
            label: 'Stage all four files',
            check: { type: 'stagedCount', atLeast: 4 },
            hint: 'git add .',
          },
          {
            label: 'Verify with the compact status',
            check: { type: 'command', text: 'git status -s' },
            hint: 'git status -s',
          },
        ],
        solution: ['git status', 'git add .', 'git status -s'],
      },
    },
    {
      id: '2-3',
      moduleId: 2,
      title: 'Commits: snapshots with a story',
      tagline: 'Write messages your future self will thank you for.',
      minutes: 9,
      xp: 60,
      blocks: [
        {
          type: 'lead',
          text: 'A commit is a message to the future. The code records what changed; the message explains why.',
        },
        { type: 'visual', name: 'commit-anatomy', caption: 'Every commit carries its own identity and a link to the past.' },
        {
          type: 'p',
          text: 'A commit records the staged snapshot, the author, the time, a unique hash and its parent commit. That parent link is what forms history — and what makes branching and merging possible later.',
        },
        {
          type: 'code',
          caption: 'The commit command',
          code: 'git add .\ngit commit -m "Add hero section to the landing page"',
        },
        { type: 'h', text: 'What makes a good message?' },
        {
          type: 'compare',
          left: {
            title: 'Hard to read',
            subtitle: 'The reviewer has to guess',
            tone: 'amber',
            items: ['fixed stuff', 'changes', 'update', 'asdf', 'final version'],
          },
          right: {
            title: 'Easy to read',
            subtitle: 'The reviewer knows what and why',
            tone: 'mint',
            items: [
              'Add hero section to the landing page',
              'Fix crash when the cart is empty',
              'Rename `usr` to `user` for clarity',
              'Cache GitHub API responses for 5 minutes',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Write in the imperative mood',
          text: '"Add", "Fix", "Remove" — as if the commit is a command. It matches the style Git itself uses, and reads naturally in a log: "Add hero section" not "Added hero section".',
        },
        {
          type: 'p',
          text: 'A commit is local. Nothing leaves your computer until you `git push`. That means you can commit messy experiments safely and clean them up later.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:2-3',
          question: 'What is the most useful thing a commit message can explain?',
          options: ['Which files changed', 'Why the change was made', 'The exact time of the commit', 'Your GitHub username'],
          answer: 1,
          explain: 'The diff already shows what changed. The message is your chance to explain why.',
        },
      ],
      lab: {
        scenario: scenarioCommit,
        intro: 'One change is staged; another file is still untracked. Make two clean commits.',
        hints: ['git status', 'git commit -m "Update the README"', 'git add notes.md', 'git commit -m "Add project notes"'],
        tasks: [
          {
            label: 'Commit the staged README change',
            check: { type: 'commits', atLeast: 2 },
            hint: 'git commit -m "Update the README"',
          },
          {
            label: 'Stage the new notes file',
            check: { type: 'stagedPath', path: 'notes.md' },
            hint: 'git add notes.md',
          },
          {
            label: 'Make a second commit and leave the tree clean',
            check: { type: 'commits', atLeast: 3 },
            hint: 'git commit -m "Add project notes"',
          },
          { label: 'Working tree is clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: [
          'git status',
          'git commit -m "Update the README"',
          'git add notes.md',
          'git commit -m "Add project notes"',
          'git status',
        ],
      },
    },
    {
      id: '2-4',
      moduleId: 2,
      title: 'Reading history and diffs',
      tagline: 'Become a detective in your own project.',
      minutes: 8,
      xp: 50,
      blocks: [
        {
          type: 'lead',
          text: 'Your history is a story. `git log` shows the chapters; `git diff` shows the sentences that changed.',
        },
        {
          type: 'p',
          text: '`git log` walks backwards from the current commit. Add `--oneline` for a compact view, `--graph` to draw the branch structure, and `--all` to include every branch.',
        },
        {
          type: 'code',
          caption: 'Three ways to read history',
          code: 'git log\ngit log --oneline\ngit log --oneline --graph --all',
        },
        {
          type: 'p',
          text: '`git diff` compares the working tree with the staging area. `git diff --staged` compares what is staged with the last commit. Run them before committing — they are a free proofread.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'When did this break?',
          text: 'Start with `git log --oneline`, find the suspicious commit, then inspect its changes. The visual graph in this app is the same information, drawn differently.',
        },
        {
          type: 'callout',
          tone: 'info',
          title: 'A diff is a conversation',
          text: 'Lines starting with `-` existed before and were removed. Lines starting with `+` are new. Context lines begin with a space. That is the whole language.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:2-4',
          question: 'What does `git diff` show by default?',
          options: [
            'Staged changes only',
            'Unstaged changes — working tree vs staging area',
            'All commits ever made',
            'Changes already pushed to GitHub',
          ],
          answer: 1,
          explain: 'Use `git diff --staged` for the staged changes.',
        },
      ],
      lab: {
        scenario: scenarioHistory,
        intro: 'Three commits and one uncommitted edit. Read the history, inspect the diff, then commit it.',
        hints: ['git log --oneline', 'git diff', 'git add README.md', 'git commit -m "Add a subtitle"'],
        tasks: [
          {
            label: 'Read the commit history',
            check: { type: 'command', text: 'git log' },
            hint: 'git log --oneline',
          },
          {
            label: 'Inspect the uncommitted diff',
            check: { type: 'command', text: 'git diff' },
            hint: 'git diff',
          },
          {
            label: 'Commit the change',
            check: { type: 'commits', atLeast: 4 },
            hint: 'git add README.md && git commit -m "Add a subtitle"',
          },
          { label: 'Leave the working tree clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: ['git log --oneline', 'git diff', 'git add README.md', 'git commit -m "Add a subtitle"'],
      },
    },
    {
      id: '2-5',
      moduleId: 2,
      title: 'Remotes: push, fetch, pull',
      tagline: 'How your laptop talks to GitHub.',
      minutes: 10,
      xp: 70,
      blocks: [
        {
          type: 'lead',
          text: 'A remote is another copy of your repository, usually on GitHub. `origin` is just the conventional name for the default one.',
        },
        { type: 'visual', name: 'remote-model', caption: 'Your local repository and the remote stay in sync through push and pull.' },
        {
          type: 'commandList',
          items: [
            { cmd: 'git remote add origin <url>', what: 'Connect this repo to a remote' },
            { cmd: 'git push -u origin main', what: 'Upload commits and remember the default upstream' },
            { cmd: 'git fetch', what: 'Download new commits but do not change your files' },
            { cmd: 'git pull', what: 'Fetch, then merge the remote branch into yours' },
          ],
        },
        {
          type: 'compare',
          left: {
            title: 'git fetch',
            subtitle: 'Look, don’t touch',
            tone: 'cyan',
            items: [
              'Downloads new commits',
              'Updates remote-tracking refs',
              'Leaves your files alone',
              'Lets you inspect before merging',
            ],
          },
          right: {
            title: 'git pull',
            subtitle: 'Fetch + merge',
            tone: 'mint',
            items: [
              'Downloads new commits',
              'Then merges them into your branch',
              'Can create a merge or fast-forward',
              'The everyday sync command',
            ],
          },
        },
        {
          type: 'callout',
          tone: 'warn',
          title: 'Pull before you push',
          text: 'Git only accepts a push that adds to the remote history. If a teammate pushed first, your push is rejected until you pull their commits. That is a safety feature, not an error.',
        },
        {
          type: 'p',
          text: '`git push -u origin main` sets `origin/main` as the upstream for your branch. After that, plain `git push` and `git pull` know where to go.',
        },
        {
          type: 'callout',
          tone: 'info',
          title: 'Create the GitHub side',
          text: 'On github.com, click **New repository**, give it a name and create it empty. Then connect your local repository with `git remote add origin <url>` and publish it with `git push -u origin main`. The simulator uses a local remote so you can practise the same commands without an account.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:2-5',
          question: '`git pull` is roughly which two commands combined?',
          options: ['fetch + merge', 'add + commit', 'clone + push', 'status + diff'],
          answer: 0,
          explain: '`pull` fetches the remote commits and then merges them into your current branch.',
        },
      ],
      lab: {
        scenario: scenarioRemote,
        intro: 'A teammate just pushed a commit. Fetch it, pull it, add your own file, then push.',
        hints: ['git fetch', 'git pull', 'git status', 'git push', 'Use the Files tab to add team.md'],
        tasks: [
          {
            label: 'Fetch the teammate’s commit without changing your files',
            check: { type: 'command', text: 'git fetch' },
            hint: 'git fetch',
          },
          {
            label: 'Pull it into your branch',
            check: { type: 'command', text: 'git pull' },
            hint: 'git pull',
          },
          {
            label: 'Add a file called team.md and commit it',
            check: { type: 'fileExists', path: 'team.md' },
            hint: 'Use the Files tab → New file, then stage and commit it.',
          },
          {
            label: 'Push your commit to GitHub',
            check: { type: 'pushed' },
            hint: 'git push',
          },
          {
            label: 'Working tree is clean and your commit is published',
            check: { type: 'clean' },
            hint: 'git status',
          },
        ],
        solution: [
          'git fetch',
          'git status',
          'git pull',
          'touch team.md',
          'git add team.md',
          'git commit -m "Add team notes"',
          'git push',
        ],
      },
    },
  ],
}

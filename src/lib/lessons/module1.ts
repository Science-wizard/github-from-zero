import type { Module } from '../lesson-types'
import {
  scenarioConfig,
  scenarioFirstRepo,
  scenarioInit,
  scenarioThreeTrees,
} from '../scenarios'

export const module1: Module = {
  id: 1,
  code: '01',
  title: 'Getting Started',
  subtitle: 'The ideas before the commands',
  description:
    'What version control actually is, why Git exists, and where GitHub fits. No commands memorised — just the mental model.',
  accent: 'mint',
  icon: 'sprout',
  lessons: [
    {
      id: '1-1',
      moduleId: 1,
      title: 'The save-point problem',
      tagline: 'Why version control exists — and why folders full of "final_v2" are not it.',
      minutes: 6,
      xp: 40,
      blocks: [
        {
          type: 'lead',
          text: 'Every project has a moment where you wish you could go back. Version control is a time machine built for exactly that moment.',
        },
        {
          type: 'p',
          text: 'You have probably saved a file called `essay_final.docx`, then `essay_final_REAL.docx`, then `essay_final_use_this_one.docx`. It works… until you need to know what changed, who changed it, or how to undo a mistake without losing a week of work.',
        },
        {
          type: 'p',
          text: 'A **version control system** (VCS) records the story of a project: every meaningful change, when it happened, and why. It gives you permission to experiment, because you can always return to a version that worked.',
        },
        { type: 'visual', name: 'version-control', caption: 'Folder chaos on the left. A readable history on the right.' },
        { type: 'h', text: "Git's big idea: snapshots" },
        {
          type: 'p',
          text: 'Git saves a snapshot of your project at each checkpoint. That checkpoint is called a **commit**. A commit has an ID, a message, an author, a timestamp, and a link to the commit before it.',
        },
        {
          type: 'p',
          text: 'Because every commit points to its parent, your history becomes a chain. You can rewind along the chain, compare any two points, or grow a new branch from any snapshot.',
        },
        {
          type: 'callout',
          tone: 'why',
          title: 'Why this matters',
          text: 'Once you see Git as a chain of snapshots, commands like `status`, `add`, and `commit` stop feeling magical. They are all about deciding what goes into the next snapshot.',
        },
        {
          type: 'keyterms',
          items: [
            { term: 'Version control', def: 'A system that records changes to files over time so you can recall any version.' },
            { term: 'Repository', def: 'A project folder that Git is tracking, including its full history.' },
            { term: 'Commit', def: 'A saved snapshot with a message, an author, and a unique ID.' },
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'You cannot break anything here',
          text: 'Every exercise in this app runs inside a simulator. Type freely — there is a Reset button on every lab.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:1-1',
          question: 'What is a commit?',
          options: [
            'A copy of your whole project uploaded to GitHub',
            'A saved snapshot of your project with a message and an ID',
            'A folder where Git stores old files',
            'A command that deletes your changes',
          ],
          answer: 1,
          explain:
            'A commit is a local snapshot. Uploading it to GitHub is a separate step called `push`.',
        },
      ],
      lab: {
        scenario: scenarioInit,
        intro: 'A folder with one file. Git is not watching it yet.',
        hints: ['git init', 'git status', 'ls'],
        tasks: [
          { label: 'Turn this folder into a Git repository', check: { type: 'command', text: 'git init' }, hint: 'git init' },
          { label: 'Ask Git what it sees', check: { type: 'command', text: 'git status' }, hint: 'git status' },
        ],
        solution: ['git init', 'git status'],
      },
    },
    {
      id: '1-2',
      moduleId: 1,
      title: 'Git is not GitHub',
      tagline: 'One is the engine. The other is where teams share the car.',
      minutes: 7,
      xp: 40,
      blocks: [
        {
          type: 'lead',
          text: 'Git and GitHub are related, but they are not the same thing. Mixing them up is the most common reason beginners feel lost.',
        },
        {
          type: 'compare',
          left: {
            title: 'Git',
            subtitle: 'The version control engine',
            tone: 'mint',
            items: [
              'Runs on your computer',
              'Works completely offline',
              'Records snapshots, branches and merges',
              'Free and open source (created in 2005)',
            ],
          },
          right: {
            title: 'GitHub',
            subtitle: 'A place to host Git repositories',
            tone: 'violet',
            items: [
              'A website and cloud service',
              'Stores a copy of your Git repo',
              'Adds pull requests, issues and reviews',
              'Also: Actions, Pages, Projects and more',
            ],
          },
        },
        { type: 'visual', name: 'git-vs-github', caption: 'Git is local. GitHub is a shared copy in the cloud.' },
        {
          type: 'p',
          text: 'Linus Torvalds built Git in 2005 to manage the Linux kernel. GitHub launched in 2008 as a social layer on top of Git. Today there are alternatives to GitHub — GitLab, Bitbucket, Codeberg — but the underlying tool is still Git.',
        },
        {
          type: 'callout',
          tone: 'info',
          title: 'The mental model',
          text: 'Git = the engine on your laptop. GitHub = a garage where a copy is parked and where teammates gather. You can use Git for years without ever opening GitHub.',
        },
        { type: 'h', text: 'Tell Git who you are' },
        {
          type: 'p',
          text: 'Every commit records an author. Set your name and email once, and every snapshot you create will carry them. GitHub uses this email to connect commits to your profile.',
        },
        {
          type: 'code',
          caption: 'Run these once on your machine',
          code: 'git config --global user.name "Your Name"\ngit config --global user.email "you@example.com"\ngit config --list',
        },
        {
          type: 'callout',
          tone: 'info',
          title: 'Install Git on your own machine',
          text: 'Download Git from https://git-scm.com/downloads for macOS, Windows or Linux. This course runs in a simulator, so you can finish it without installing anything — but you will need Git locally to use these commands on a real project.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Careful with a public email',
          text: 'Your email appears in public commit history. If that bothers you, GitHub gives you a private `noreply` address you can use instead.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:1-2',
          question: 'Which one works without an internet connection?',
          options: ['GitHub', 'Git', 'Both need internet', 'Neither needs internet'],
          answer: 1,
          explain: 'Git is local software. GitHub is a website, so it needs a connection.',
        },
      ],
      lab: {
        scenario: scenarioConfig,
        intro: 'Set up the identity that will appear on every commit you make.',
        hints: [
          'git config --global user.name "Your Name"',
          'git config --global user.email "you@example.com"',
          'git config --list',
        ],
        tasks: [
          {
            label: 'Set your name',
            check: { type: 'command', text: 'user.name' },
            hint: 'git config --global user.name "Your Name"',
          },
          {
            label: 'Set your email',
            check: { type: 'command', text: 'user.email' },
            hint: 'git config --global user.email "you@example.com"',
          },
          {
            label: 'Check your configuration',
            check: { type: 'command', text: 'config --list' },
            hint: 'git config --list',
          },
        ],
        solution: [
          'git config --global user.name "Your Name"',
          'git config --global user.email "you@example.com"',
          'git config --list',
        ],
      },
    },
    {
      id: '1-3',
      moduleId: 1,
      title: 'Your first repository',
      tagline: 'Init, status, add, commit — the four commands that start everything.',
      minutes: 9,
      xp: 60,
      blocks: [
        {
          type: 'lead',
          text: 'A repository is simply a folder that Git is watching. Creating one takes one command.',
        },
        {
          type: 'p',
          text: 'Inside your project folder, run `git init`. Git creates a hidden `.git` directory. It is the brain: it stores every commit, branch and setting. You never edit it by hand.',
        },
        {
          type: 'p',
          text: 'From then on, your work follows a loop: **edit → stage → commit**. You will repeat this loop thousands of times as a developer. It should become muscle memory.',
        },
        {
          type: 'code',
          caption: 'The first loop',
          code: 'git init\ngit status\ngit add .\ngit commit -m "Create my first website"\ngit log --oneline',
        },
        {
          type: 'visual',
          name: 'commit-anatomy',
          caption: 'A commit bundles a snapshot, a message, an author and a parent.',
        },
        { type: 'h', text: 'What each command did' },
        {
          type: 'list',
          ordered: true,
          items: [
            '`git init` created an empty repository on branch `main`.',
            '`git status` showed that every file was untracked — Git could see them, but was not following them yet.',
            '`git add .` staged every file, putting it on the counter for the next snapshot.',
            '`git commit -m "..."` took the snapshot and added it to history.',
            '`git log --oneline` let you read that history back.',
          ],
        },
        {
          type: 'callout',
          tone: 'why',
          title: 'Why stage at all?',
          text: 'Staging lets you decide what belongs in a commit. You might fix a bug and clean up a comment in the same hour — but commit them separately so the history stays understandable.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Commit early, commit often',
          text: 'Small commits are easier to read, review and undo. A commit does not need to finish the whole feature. It just needs to be a coherent step.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:1-3',
          question: 'Which command creates a new Git repository?',
          options: ['git start', 'git begin', 'git init', 'git new'],
          answer: 2,
          explain: '`git init` initialises an empty repository in the current folder.',
        },
      ],
      lab: {
        scenario: scenarioFirstRepo,
        intro: 'Three untracked files, no repository yet. Build your first commit.',
        hints: ['git init', 'git status', 'git add .', 'git commit -m "Initial commit"', 'git log --oneline'],
        tasks: [
          { label: 'Initialise the repository', check: { type: 'command', text: 'git init' }, hint: 'git init' },
          { label: 'See the untracked files', check: { type: 'command', text: 'git status' }, hint: 'git status' },
          { label: 'Stage everything', check: { type: 'command', text: 'git add' }, hint: 'git add .' },
          {
            label: 'Create your first commit',
            check: { type: 'commits', atLeast: 1 },
            hint: 'git commit -m "Initial commit"',
          },
          {
            label: 'Read your history',
            check: { type: 'command', text: 'git log' },
            hint: 'git log --oneline',
          },
          { label: 'Leave the working tree clean', check: { type: 'clean' }, hint: 'Commit everything that changed.' },
        ],
        solution: ['git init', 'git status', 'git add .', 'git commit -m "Initial commit"', 'git log --oneline'],
      },
    },
    {
      id: '1-4',
      moduleId: 1,
      title: 'The three trees',
      tagline: 'Working tree, staging area, commit history — the map that makes Git click.',
      minutes: 9,
      xp: 60,
      blocks: [
        {
          type: 'lead',
          text: 'Git has three places a change can live. Most beginner confusion disappears the moment you can name them.',
        },
        { type: 'visual', name: 'three-trees', caption: 'Changes flow from your files, through the index, into history.' },
        {
          type: 'keyterms',
          items: [
            { term: 'Working tree', def: 'The files you can open and edit right now.' },
            { term: 'Staging area (index)', def: 'The changes you have picked for the next commit.' },
            { term: 'HEAD', def: 'A pointer to the latest commit on the branch you are on.' },
          ],
        },
        {
          type: 'p',
          text: 'Think of a post office. The working tree is the letter you are writing. The staging area is the envelope you have addressed and sealed. A commit is the letter being sent and copied into the archive. Nothing is permanent until it is in the archive.',
        },
        {
          type: 'callout',
          tone: 'why',
          title: 'Staging is a feature, not a chore',
          text: 'It lets you separate "fix the typo" from "rewrite the homepage" even if you did both in the same afternoon. Clean history is a gift to your future self and your reviewers.',
        },
        {
          type: 'code',
          caption: 'Move one change through all three trees',
          code: 'git status                 # what changed?\ngit add README.md          # working tree -> staging\ngit status                 # now it is "to be committed"\ngit commit -m "Update intro"   # staging -> history',
        },
        {
          type: 'callout',
          tone: 'warn',
          title: '`git add` is not `git commit`',
          text: 'Staging does not save anything to history. If you close your laptop after `git add`, the change is still only in the staging area — not in a commit.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:1-4',
          question: 'Where does `git add` put your changes?',
          options: ['Directly into a new commit', 'Into the staging area', 'Onto GitHub', 'Into a branch'],
          answer: 1,
          explain: '`git add` moves changes into the index, ready for the next commit.',
        },
      ],
      lab: {
        scenario: scenarioThreeTrees,
        intro: 'One edited file and one brand-new file. Practise the three-tree flow.',
        hints: ['git status', 'git add README.md', 'git commit -m "Update the intro"', 'git add notes.md', 'git commit -m "Add notes"'],
        tasks: [
          {
            label: 'Stage the edited README',
            check: { type: 'stagedPath', path: 'README.md' },
            hint: 'git add README.md',
          },
          {
            label: 'Commit the staged change',
            check: { type: 'commits', atLeast: 2 },
            hint: 'git commit -m "Update the intro"',
          },
          {
            label: 'Stage the new notes file',
            check: { type: 'stagedPath', path: 'notes.md' },
            hint: 'git add notes.md',
          },
          {
            label: 'Commit it and leave everything clean',
            check: { type: 'clean' },
            hint: 'git commit -m "Add notes"',
          },
        ],
        solution: [
          'git status',
          'git add README.md',
          'git commit -m "Update the intro"',
          'git add notes.md',
          'git commit -m "Add notes"',
        ],
      },
    },
  ],
}

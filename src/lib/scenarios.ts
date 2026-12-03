import {
  createRepoState,
  runSteps,
  teammateCommit,
  writeWorkingFile,
  type RepoState,
} from './git'

function repo(
  name: string,
  commits: Array<{ message: string; files: Record<string, string> }>,
  remoteUrl?: string,
): RepoState {
  let s = createRepoState(name)
  s.initialized = true
  s.head = { type: 'branch', name: 'main' }
  s.branches = { main: '' }
  for (const commit of commits) {
    s.files = { ...commit.files }
    s = runSteps(s, ['git add -A', `git commit -m "${commit.message}"`])
  }
  if (remoteUrl) {
    s = runSteps(s, [`git remote add origin ${remoteUrl}`, 'git push -u origin main'])
  }
  return s
}

function commitAll(s: RepoState, message: string): RepoState {
  return runSteps(s, ['git add -A', `git commit -m "${message}"`])
}

/* ------------------------------ module 01 ------------------------------ */

export function scenarioInit() {
  const s = createRepoState('zero-to-git')
  s.files = { 'README.md': '# My first repository\n\nThis is where the story begins.\n' }
  return s
}

export function scenarioConfig() {
  return repo('zero-to-git', [
    {
      message: 'Initial commit',
      files: { 'README.md': '# My first repository\n\nThis is where the story begins.\n' },
    },
  ])
}

export function scenarioFirstRepo() {
  const s = createRepoState('my-first-repo')
  s.files = {
    'README.md': '# My first repo\n\nLearning Git one commit at a time.\n',
    'index.html': '<!doctype html>\n<html>\n  <body>\n    <h1>Hello, Git!</h1>\n  </body>\n</html>\n',
    'style.css': 'body {\n  font-family: system-ui;\n}\n',
  }
  return s
}

export function scenarioThreeTrees() {
  let s = repo('three-trees', [
    {
      message: 'Initial commit',
      files: {
        'README.md': '# Three Trees\n\nA demo of the working tree, the index and the commit history.\n',
        'index.html': '<h1>Three Trees</h1>\n',
      },
    },
  ])
  s = writeWorkingFile(
    s,
    'README.md',
    '# Three Trees\n\nA demo of the working tree, the index and the commit history.\n\nNow with a new paragraph.\n',
  )
  s = writeWorkingFile(s, 'notes.md', 'Remember: staging is the waiting room.\n')
  return s
}

/* ------------------------------ module 02 ------------------------------ */

export function scenarioStatus() {
  let s = repo('status-lab', [
    {
      message: 'Initial commit',
      files: {
        'README.md': '# Status Lab\n\nLearning to read git status.\n',
        'style.css': 'body {\n  color: #111;\n}\n',
      },
    },
  ])
  s = writeWorkingFile(s, 'style.css', 'body {\n  color: #111;\n  background: #fafafa;\n}\n')
  s = writeWorkingFile(s, 'notes.md', 'A brand new file that Git has never seen.\n')
  return s
}

export function scenarioAdd() {
  let s = repo('add-lab', [
    {
      message: 'Initial commit',
      files: {
        'README.md': '# Add Lab\n',
        'style.css': 'body { margin: 0; }\n',
        'index.html': '<h1>Add Lab</h1>\n',
      },
    },
  ])
  s = writeWorkingFile(s, 'README.md', '# Add Lab\n\nNow with more words.\n')
  s = writeWorkingFile(s, 'style.css', 'body { margin: 0; padding: 24px; }\n')
  s = writeWorkingFile(s, 'notes.md', 'New notes.\n')
  s = writeWorkingFile(s, 'todo.md', '- practice git add\n- read the graph\n')
  return s
}

export function scenarioCommit() {
  let s = repo('commit-lab', [
    {
      message: 'Initial commit',
      files: {
        'README.md': '# Commit Lab\n',
        'style.css': 'body { margin: 0; }\n',
      },
    },
  ])
  s = writeWorkingFile(s, 'README.md', '# Commit Lab\n\nA change that is already staged.\n')
  s = writeWorkingFile(s, 'notes.md', 'A brand new note, not staged yet.\n')
  s = runSteps(s, ['git add README.md'])
  return s
}

export function scenarioHistory() {
  let s = repo('history-lab', [
    { message: 'Initial commit', files: { 'README.md': '# History Lab\n' } },
    { message: 'Add base styles', files: { 'README.md': '# History Lab\n', 'style.css': 'body { margin: 0; }\n' } },
    {
      message: 'Add the layout',
      files: {
        'README.md': '# History Lab\n',
        'style.css': 'body { margin: 0; }\n',
        'app.js': "console.log('hello history')\n",
      },
    },
  ])
  s = writeWorkingFile(s, 'README.md', '# History Lab\n\nNow with a subtitle.\n')
  return s
}

export function scenarioRemote() {
  let s = repo(
    'remote-lab',
    [
      { message: 'Initial commit', files: { 'README.md': '# Remote Lab\n' } },
      {
        message: 'Add notes',
        files: { 'README.md': '# Remote Lab\n', 'notes.md': 'Local notes.\n' },
      },
    ],
    'https://github.com/you/remote-lab.git',
  )
  s = teammateCommit(s, {
    message: 'Add team guidelines',
    files: { 'team.md': 'Be kind. Review code. Ship small changes.\n' },
  })
  return s
}

/* ------------------------------ module 03 ------------------------------ */

const threeCommitProject = () =>
  repo('branch-lab', [
    { message: 'Initial commit', files: { 'README.md': '# Branch Lab\n' } },
    { message: 'Add styles', files: { 'README.md': '# Branch Lab\n', 'style.css': 'body { margin: 0; }\n' } },
    {
      message: 'Add the hero section',
      files: {
        'README.md': '# Branch Lab\n',
        'style.css': 'body { margin: 0; }\n',
        'hero.html': '<section class="hero">Hello</section>\n',
      },
    },
  ])

export function scenarioBranch() {
  return threeCommitProject()
}

export function scenarioSwitch() {
  return repo('switch-lab', [
    { message: 'Initial commit', files: { 'README.md': '# Switch Lab\n' } },
    {
      message: 'Add the layout',
      files: { 'README.md': '# Switch Lab\n', 'style.css': 'body { max-width: 60ch; }\n' },
    },
  ])
}

export function scenarioFastForward() {
  let s = repo('footer-lab', [
    { message: 'Initial commit', files: { 'README.md': '# Footer Lab\n' } },
    {
      message: 'Add the page shell',
      files: { 'README.md': '# Footer Lab\n', 'index.html': '<main>Content</main>\n' },
    },
  ])
  s = runSteps(s, ['git switch -c feature/footer'])
  s = writeWorkingFile(s, 'footer.html', '<footer>Made with Git</footer>\n')
  s = commitAll(s, 'Add footer markup')
  s = runSteps(s, ['git switch main'])
  return s
}

export function scenarioMergeCommit() {
  let s = repo('pricing-lab', [
    { message: 'Initial commit', files: { 'README.md': '# Pricing Lab\n' } },
    {
      message: 'Add the landing page',
      files: { 'README.md': '# Pricing Lab\n', 'pricing.md': 'Starter: $9\nPro: $19\n' },
    },
  ])
  s = runSteps(s, ['git switch -c feature/pricing'])
  s = writeWorkingFile(s, 'pricing.md', 'Starter: $9\nPro: $29\n')
  s = commitAll(s, 'Raise the Pro plan price')
  s = runSteps(s, ['git switch main'])
  s = writeWorkingFile(s, 'README.md', '# Pricing Lab\n\nNow with a clearer headline.\n')
  s = commitAll(s, 'Clarify the README headline')
  return s
}

/* ------------------------------ module 04 ------------------------------ */

export function scenarioCollaboration() {
  return createRepoState('aurora-notes')
}

export function scenarioPullRequest() {
  return repo(
    'aurora-notes',
    [
      { message: 'Initial commit', files: { 'README.md': '# Aurora Notes\n' } },
      {
        message: 'Add app shell',
        files: {
          'README.md': '# Aurora Notes\n',
          'app.ts': "export const app = 'aurora'\n",
        },
      },
    ],
    'https://github.com/you/aurora-notes.git',
  )
}

export function scenarioReview() {
  let s = repo(
    'aurora-notes',
    [
      { message: 'Initial commit', files: { 'README.md': '# Aurora Notes\n' } },
      {
        message: 'Add app shell',
        files: {
          'README.md': '# Aurora Notes\n',
          'app.ts': "export const app = 'aurora'\n",
        },
      },
    ],
    'https://github.com/you/aurora-notes.git',
  )
  s = runSteps(s, ['git switch -c feature/review'])
  s = writeWorkingFile(s, 'README.md', '# Aurora Notes\n\nA calm place for your notes.\n')
  s = commitAll(s, 'Polish the README intro')
  s = runSteps(s, ['git push -u origin feature/review', 'git switch main'])
  return s
}

/* ------------------------------ module 05 ------------------------------ */

export function scenarioConflict() {
  let s = repo('conflict-lab', [
    {
      message: 'Initial commit',
      files: {
        'README.md': '# Conflict Lab\n',
        'pricing.md': '# Pricing\n\nStarter: $9\nPro: $19\n',
      },
    },
  ])
  s = runSteps(s, ['git switch -c feature/pricing'])
  s = writeWorkingFile(s, 'pricing.md', '# Pricing\n\nStarter: $9\nPro: $29\n')
  s = commitAll(s, 'Raise Pro to $29')
  s = runSteps(s, ['git switch main'])
  s = writeWorkingFile(s, 'pricing.md', '# Pricing\n\nStarter: $9\nPro: $24\n')
  s = commitAll(s, 'Adjust Pro to $24')
  return s
}

export function scenarioStash() {
  let s = repo('stash-lab', [
    { message: 'Initial commit', files: { 'README.md': '# Stash Lab\n' } },
    {
      message: 'Add the page shell',
      files: { 'README.md': '# Stash Lab\n', 'index.html': '<main>Work in progress</main>\n' },
    },
  ])
  s = writeWorkingFile(
    s,
    'README.md',
    '# Stash Lab\n\nA half-finished idea that is not ready to commit yet.\n',
  )
  return s
}

export function scenarioUndo() {
  return repo('undo-lab', [
    {
      message: 'Initial commit',
      files: { 'README.md': '# Undo Lab\n\nA small site to practice undoing changes.\n' },
    },
    {
      message: 'Add styles',
      files: {
        'README.md': '# Undo Lab\n\nA small site to practice undoing changes.\n',
        'style.css': 'body { margin: 0; }\n',
      },
    },
    {
      message: 'Add broken link',
      files: {
        'README.md': '# Undo Lab\n\nA small site to practice undoing changes.\n\n[broken link](http://example.com/missing)\n',
        'style.css': 'body { margin: 0; }\n',
      },
    },
  ])
}

export function scenarioRebase() {
  let s = repo('rebase-lab', [
    { message: 'Initial commit', files: { 'README.md': '# Rebase Lab\n' } },
    {
      message: 'Add styles',
      files: { 'README.md': '# Rebase Lab\n', 'style.css': 'body { margin: 0; }\n' },
    },
  ])
  s = runSteps(s, ['git switch -c feature/pricing'])
  s = writeWorkingFile(s, 'pricing.md', 'Starter: $9\nPro: $29\n')
  s = commitAll(s, 'Add pricing section')
  s = runSteps(s, ['git switch main'])
  s = writeWorkingFile(s, 'README.md', '# Rebase Lab\n\nNow with a proper intro.\n')
  s = commitAll(s, 'Write the README intro')
  s = runSteps(s, ['git switch feature/pricing'])
  return s
}

/* ------------------------------ module 06 ------------------------------ */

export function scenarioCapstone() {
  let s = repo(
    'hackathon-aurora',
    [
      {
        message: 'Initial commit',
        files: { 'README.md': '# Aurora Notes\n\nBuilt during the weekend hackathon.\n' },
      },
      {
        message: 'Add app shell',
        files: {
          'README.md': '# Aurora Notes\n\nBuilt during the weekend hackathon.\n',
          'app.ts': "export const app = 'aurora'\n",
          'styles.css': 'body { background: #0b1020; color: white; }\n',
        },
      },
    ],
    'https://github.com/team/hackathon-aurora.git',
  )
  s = teammateCommit(s, {
    message: 'Add team notes from standup',
    files: { 'team-notes.md': '- Maya: navigation\n- Sam: empty states\n- You: dashboard\n' },
    author: 'Sam Rivera',
  })
  return s
}

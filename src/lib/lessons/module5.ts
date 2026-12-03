import type { Module } from '../lesson-types'
import {
  scenarioConflict,
  scenarioRebase,
  scenarioStash,
  scenarioUndo,
} from '../scenarios'

export const module5: Module = {
  id: 5,
  code: '05',
  title: 'Advanced Git',
  subtitle: 'When things get real',
  description:
    'Conflicts, stashes, undo buttons and rebases. The tools that turn a scary error message into a calm next step.',
  accent: 'rose',
  icon: 'sparkles',
  lessons: [
    {
      id: '5-1',
      moduleId: 5,
      title: 'Merge conflicts, demystified',
      tagline: 'Git is not shouting at you. It is asking a question.',
      minutes: 11,
      xp: 100,
      blocks: [
        {
          type: 'lead',
          text: 'A merge conflict happens when two branches change the same lines of the same file. Git cannot know which version the team wants, so it asks.',
        },
        { type: 'visual', name: 'conflict', caption: 'Both branches edited the same line. Git shows both and waits.' },
        {
          type: 'p',
          text: 'Git writes both versions into the file, separated by markers. The file is temporarily “unmerged”. Resolve it by choosing or combining the versions, deleting the markers, then staging and committing.',
        },
        {
          type: 'code',
          caption: 'What a conflict looks like inside a file',
          code: '<<<<<<< HEAD\nPro: $24\n=======\nPro: $29\n>>>>>>> feature/pricing',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Run `git status` — it lists the unmerged files.',
            'Open each file and find the `<<<<<<<` markers.',
            'Decide what the final content should be. It can be one side, the other, or a mix.',
            'Delete all three marker lines.',
            '`git add <file>` to mark it resolved.',
            '`git commit` to complete the merge.',
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Keep the best answer, not your side',
          text: 'A conflict is a design decision, not a winner. If you are unsure which version is right, ask the person who wrote the other one. Five minutes of conversation beats an hour of guessing.',
        },
        {
          type: 'callout',
          tone: 'warn',
          title: 'Escaping safely',
          text: 'Not ready to resolve? `git merge --abort` puts everything back exactly as it was before the merge. You can always walk away and try again.',
        },
        {
          type: 'cta',
          to: '/conflict',
          label: 'Open the Conflict Lab',
          title: 'Resolve one visually',
          text: 'Two teammates edited the same pricing page. Pick the lines you want, watch the markers disappear, and commit the resolution.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:5-1',
          question: 'What do the conflict markers mean?',
          options: [
            'Git has deleted both versions',
            'Git is showing both versions and waiting for you to decide',
            'The file is corrupted',
            'The repository is broken forever',
          ],
          answer: 1,
          explain: 'Git keeps both sides between the markers so you can choose or combine them.',
        },
      ],
      lab: {
        scenario: scenarioConflict,
        intro: 'Both branches changed the same price. Trigger the conflict, inspect it, then abort safely.',
        hints: ['git status', 'git merge feature/pricing', 'git status', 'git merge --abort', 'Resolve one for real in the Conflict Lab'],
        tasks: [
          {
            label: 'Try to merge feature/pricing',
            check: { type: 'command', text: 'git merge feature/pricing' },
            hint: 'git merge feature/pricing',
          },
          {
            label: 'See the unmerged file in status',
            check: { type: 'command', text: 'git status' },
            hint: 'git status',
          },
          {
            label: 'Abort the merge safely',
            check: { type: 'command', text: 'merge --abort' },
            hint: 'git merge --abort',
          },
          {
            label: 'Resolve a conflict in the Conflict Lab',
            check: { type: 'flag', key: 'conflict:resolved' },
            hint: 'Open the Conflict Lab and finish the resolution.',
          },
        ],
        solution: [
          'git merge feature/pricing',
          'git status',
          'git merge --abort',
        ],
      },
    },
    {
      id: '5-2',
      moduleId: 5,
      title: 'Stash: a pocket for unfinished work',
      tagline: 'Save your messy half-idea without making a commit.',
      minutes: 8,
      xp: 70,
      blocks: [
        {
          type: 'lead',
          text: 'You are mid-edit when someone asks for an urgent fix. You are not ready to commit, but you cannot switch branches with a dirty tree. Git stash is the pocket.',
        },
        { type: 'visual', name: 'stash', caption: 'Stash puts your unfinished changes aside so you can work on something else.' },
        {
          type: 'commandList',
          items: [
            { cmd: 'git stash', what: 'Put uncommitted changes in the pocket' },
            { cmd: 'git stash list', what: 'See what is in the pocket' },
            { cmd: 'git stash pop', what: 'Take the latest entry back out' },
            { cmd: 'git stash apply', what: 'Restore it but keep the entry' },
            { cmd: 'git stash drop', what: 'Throw the latest entry away' },
          ],
        },
        {
          type: 'p',
          text: 'After a stash, your working tree matches the last commit — clean enough to switch branches. When you return, `git stash pop` puts the changes back exactly where they were.',
        },
        {
          type: 'callout',
          tone: 'warn',
          title: 'A stash is not a backup',
          text: 'Stashes are easy to forget and easy to lose track of. If work matters, make a real commit on a branch — even a small “WIP” commit — and push it. Stash is for minutes, not weeks.',
        },
        {
          type: 'callout',
          tone: 'engineer',
          title: 'When stash is the right tool',
          text: 'Quick context switches, a hotfix on main, or testing whether a bug existed before your edits. For anything longer, use a branch.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:5-2',
          question: 'What does `git stash pop` do?',
          options: [
            'Deletes your latest commit',
            'Restores the latest stash and removes it from the list',
            'Uploads your stash to GitHub',
            'Creates a new branch',
          ],
          answer: 1,
          explain: '`pop` restores and removes. `apply` restores but keeps the entry.',
        },
      ],
      lab: {
        scenario: scenarioStash,
        intro: 'You have a half-finished README edit. Stash it, ship a hotfix, then bring it back.',
        hints: [
          'git stash',
          'git stash list',
          'git add . && git commit -m "Add hotfix"',
          'git stash pop',
          'git add . && git commit -m "Finish README edit"',
        ],
        tasks: [
          {
            label: 'Stash the unfinished README edit',
            check: { type: 'command', text: 'git stash' },
            hint: 'git stash',
          },
          {
            label: 'Confirm the working tree is clean',
            check: { type: 'clean' },
            hint: 'git status',
          },
          {
            label: 'Commit a hotfix while the README is parked',
            check: { type: 'commits', atLeast: 3 },
            hint: 'Create hotfix.md, then git add . && git commit -m "Add hotfix"',
          },
          {
            label: 'Bring the README edit back',
            check: { type: 'command', text: 'stash pop' },
            hint: 'git stash pop',
          },
          {
            label: 'Finish and commit the restored work',
            check: { type: 'commits', atLeast: 4 },
            hint: 'git add . && git commit -m "Finish the README edit"',
          },
          {
            label: 'The stash is empty and the tree is clean',
            check: { type: 'stashCount', count: 0 },
            hint: 'Pop removes the stash entry automatically.',
          },
        ],
        solution: [
          'git stash',
          'git status',
          'touch hotfix.md',
          'git add hotfix.md',
          'git commit -m "Add hotfix"',
          'git stash pop',
          'git add .',
          'git commit -m "Finish the README edit"',
        ],
      },
    },
    {
      id: '5-3',
      moduleId: 5,
      title: 'Undo without panic',
      tagline: 'Restore, reset, revert — three undos for three different problems.',
      minutes: 10,
      xp: 90,
      blocks: [
        {
          type: 'lead',
          text: 'Git gives you several ways to undo. The skill is choosing the one that matches the situation.',
        },
        {
          type: 'compare',
          left: {
            title: 'git reset',
            subtitle: 'Move the branch backwards',
            tone: 'amber',
            items: [
              'Rewrites where the branch points',
              '`--soft` keeps changes staged',
              '`--mixed` keeps files, unstages',
              '`--hard` discards everything',
              'Never use on shared history',
            ],
          },
          right: {
            title: 'git revert',
            subtitle: 'Make a new commit that undoes one',
            tone: 'mint',
            items: [
              'Keeps the original commit in history',
              'Safe to use on shared branches',
              'Creates a “Revert …” commit',
              'The right tool for pushed mistakes',
              'History stays honest',
            ],
          },
        },
        {
          type: 'code',
          caption: 'Three different undos',
          code: 'git restore README.md       # discard unstaged changes to one file\ngit reset --soft HEAD~1     # undo the last commit, keep changes staged\ngit reset --hard HEAD~1     # undo the last commit AND every change\ngit revert HEAD             # new commit that reverses the last one',
        },
        {
          type: 'callout',
          tone: 'warn',
          title: '`--hard` is permanent',
          text: 'It throws away uncommitted work and moves the branch. That is useful before a fresh start, and dangerous everywhere else. Never rewrite history that other people have already pulled.',
        },
        {
          type: 'p',
          text: 'A useful rule: if the commit is only on your laptop, `reset` is fine. If it has been pushed, `revert` is the polite option.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:5-3',
          question: 'Which undo is safe on a branch teammates have already pulled?',
          options: ['git reset --hard', 'git revert', 'Deleting the repository', 'Force-pushing'],
          answer: 1,
          explain: 'Revert adds a new commit, so everyone’s history stays consistent.',
        },
      ],
      lab: {
        scenario: scenarioUndo,
        intro: 'The latest commit added a broken link. Revert it safely, then practise a hard reset on a throwaway commit.',
        hints: ['git revert HEAD', 'git log --oneline', 'Create oops.md and commit it', 'git reset --hard HEAD~1', 'git status'],
        tasks: [
          {
            label: 'Revert the broken-link commit',
            check: { type: 'commitMessage', text: 'Revert' },
            hint: 'git revert HEAD',
          },
          {
            label: 'Make a throwaway commit',
            check: { type: 'command', text: 'git commit' },
            hint: 'Create oops.md, stage it, commit with -m "oops"',
          },
          {
            label: 'Hard reset to remove it',
            check: { type: 'command', text: 'reset --hard' },
            hint: 'git reset --hard HEAD~1',
          },
          {
            label: 'The throwaway file is gone',
            check: { type: 'fileMissing', path: 'oops.md' },
            hint: 'Look at the Files tab after the reset.',
          },
          { label: 'Working tree is clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: [
          'git revert HEAD',
          'git log --oneline',
          'touch oops.md',
          'git add oops.md',
          'git commit -m "oops"',
          'git reset --hard HEAD~1',
          'git status',
        ],
      },
    },
    {
      id: '5-4',
      moduleId: 5,
      title: 'Rebase: rewrite for a tidy history',
      tagline: 'Replay your commits on top of main instead of merging.',
      minutes: 10,
      xp: 90,
      blocks: [
        {
          type: 'lead',
          text: 'Rebase takes your branch’s commits and replays them on top of another branch. The result is a straight line instead of a tangle.',
        },
        { type: 'visual', name: 'rebase', caption: 'Same changes, new base, new commit hashes.' },
        {
          type: 'code',
          code: 'git switch feature/pricing\ngit rebase main\n# replay your commits on top of the latest main\ngit switch main\ngit merge feature/pricing   # now a fast-forward',
        },
        {
          type: 'p',
          text: 'Because a rebased commit gets a new parent, it also gets a new hash. Git is not editing the old commit; it is creating a copy with the same content in a new position.',
        },
        {
          type: 'callout',
          tone: 'warn',
          title: 'The golden rule of rebase',
          text: 'Never rebase commits that other people have already pulled. Their history still points at the old commits; yours points at copies. Chaos follows. Rebase your own local work only.',
        },
        {
          type: 'callout',
          tone: 'engineer',
          title: 'When to use it',
          text: 'Before opening a pull request, a quick rebase onto main removes “merge main into branch” noise and makes the diff easier to review. After that, merge normally.',
        },
        {
          type: 'quiz',
          flagKey: 'quiz:5-4',
          question: 'What happens to your commit hashes during a rebase?',
          options: ['They stay exactly the same', 'They change, because the commits get new parents', 'They are deleted', 'They become branches'],
          answer: 1,
          explain: 'A commit hash includes its parent. A new parent means a new hash.',
        },
      ],
      lab: {
        scenario: scenarioRebase,
        intro: 'feature/pricing has drifted from main. Rebase it, then merge it cleanly.',
        hints: ['git rebase main', 'git switch main', 'git merge feature/pricing', 'git log --oneline --graph --all'],
        tasks: [
          {
            label: 'Rebase feature/pricing onto main',
            check: { type: 'command', text: 'git rebase main' },
            hint: 'git rebase main',
          },
          {
            label: 'Switch to main',
            check: { type: 'onBranch', name: 'main' },
            hint: 'git switch main',
          },
          {
            label: 'Merge the rebased branch',
            check: { type: 'merged', branch: 'feature/pricing' },
            hint: 'git merge feature/pricing',
          },
          {
            label: 'History is a straight line',
            check: { type: 'noMergeCommits' },
            hint: 'No merge commits should remain on main.',
          },
          { label: 'Working tree is clean', check: { type: 'clean' }, hint: 'git status' },
        ],
        solution: [
          'git rebase main',
          'git switch main',
          'git merge feature/pricing',
          'git log --oneline --graph --all',
          'git status',
        ],
      },
    },
  ],
}

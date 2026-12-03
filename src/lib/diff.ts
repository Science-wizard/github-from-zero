export type DiffLine = {
  type: 'add' | 'del' | 'ctx' | 'hunk' | 'meta'
  text: string
  oldNo?: number
  newNo?: number
}

function lcs(a: string[], b: string[]): Array<[number, number]> {
  // Trim common prefix / suffix for performance.
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) start++
  let endA = a.length
  let endB = b.length
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--
    endB--
  }

  const midA = a.slice(start, endA)
  const midB = b.slice(start, endB)
  const pairs: Array<[number, number]> = []

  if (midA.length * midB.length > 400_000) {
    // Too large to diff precisely — treat the middle as a full replacement.
    for (let i = 0; i < midA.length; i++) pairs.push([i, -1])
    for (let j = 0; j < midB.length; j++) pairs.push([-1, j])
  } else {
    const n = midA.length
    const m = midB.length
    const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = midA[i] === midB[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
    let i = 0
    let j = 0
    while (i < n && j < m) {
      if (midA[i] === midB[j]) {
        pairs.push([i, j])
        i++
        j++
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        pairs.push([i, -1])
        i++
      } else {
        pairs.push([-1, j])
        j++
      }
    }
    while (i < n) pairs.push([i++, -1])
    while (j < m) pairs.push([-1, j++])
  }

  const result: Array<[number, number]> = []
  for (let k = 0; k < start; k++) result.push([k, k])
  for (const [i, j] of pairs) result.push([i === -1 ? -1 : i + start, j === -1 ? -1 : j + start])
  for (let k = 0; k < a.length - endA; k++) result.push([endA + k, endB + k])
  return result
}

export function diffLines(oldText: string, newText: string): DiffLine[] {
  const a = oldText === '' ? [] : oldText.replace(/\n$/, '').split('\n')
  const b = newText === '' ? [] : newText.replace(/\n$/, '').split('\n')
  if (oldText === newText) return []

  const pairs = lcs(a, b)
  const out: DiffLine[] = []
  let oldNo = 1
  let newNo = 1
  for (const [i, j] of pairs) {
    if (i === -1) {
      out.push({ type: 'add', text: b[j], newNo })
      newNo++
    } else if (j === -1) {
      out.push({ type: 'del', text: a[i], oldNo })
      oldNo++
    } else {
      out.push({ type: 'ctx', text: a[i], oldNo, newNo })
      oldNo++
      newNo++
    }
  }
  return out
}

/** A compact unified diff, GitHub-style-ish, for terminals and diff views. */
export function unifiedDiff(path: string, oldText: string, newText: string, context = 3): DiffLine[] {
  const lines = diffLines(oldText, newText)
  if (!lines.length) return []
  const out: DiffLine[] = []
  out.push({ type: 'meta', text: `diff --git a/${path} b/${path}` })
  out.push({ type: 'meta', text: `--- a/${path}` })
  out.push({ type: 'meta', text: `+++ b/${path}` })

  const changed = lines
    .map((l, idx) => (l.type === 'ctx' ? -1 : idx))
    .filter((idx) => idx >= 0)

  const hunks: Array<[number, number]> = []
  for (const idx of changed) {
    const from = Math.max(0, idx - context)
    const to = Math.min(lines.length - 1, idx + context)
    const last = hunks[hunks.length - 1]
    if (last && from <= last[1] + 1) last[1] = Math.max(last[1], to)
    else hunks.push([from, to])
  }

  for (const [from, to] of hunks) {
    const slice = lines.slice(from, to + 1)
    const oldStart = slice.find((l) => l.oldNo !== undefined)?.oldNo ?? 1
    const newStart = slice.find((l) => l.newNo !== undefined)?.newNo ?? 1
    const oldCount = slice.filter((l) => l.type !== 'add').length
    const newCount = slice.filter((l) => l.type !== 'del').length
    out.push({ type: 'hunk', text: `@@ -${oldStart},${oldCount} +${newStart},${newCount} @@` })
    for (const l of slice) {
      out.push({
        type: l.type,
        text: (l.type === 'add' ? '+' : l.type === 'del' ? '-' : ' ') + l.text,
      })
    }
  }
  return out
}

export type FileDiff = {
  path: string
  status: 'added' | 'modified' | 'deleted'
  additions: number
  deletions: number
  lines: DiffLine[]
  oldText: string
  newText: string
}

export function diffTrees(
  oldFiles: Record<string, string>,
  newFiles: Record<string, string>,
): FileDiff[] {
  const paths = Array.from(new Set([...Object.keys(oldFiles), ...Object.keys(newFiles)])).sort()
  const result: FileDiff[] = []
  for (const path of paths) {
    const before = oldFiles[path]
    const after = newFiles[path]
    if (before === after) continue
    const status = before === undefined ? 'added' : after === undefined ? 'deleted' : 'modified'
    const lines = unifiedDiff(path, before ?? '', after ?? '')
    const additions = lines.filter((l) => l.type === 'add' && l.text.startsWith('+')).length
    const deletions = lines.filter((l) => l.type === 'del' && l.text.startsWith('-')).length
    result.push({
      path,
      status,
      additions,
      deletions,
      lines,
      oldText: before ?? '',
      newText: after ?? '',
    })
  }
  return result
}

export function diffSummary(
  oldFiles: Record<string, string>,
  newFiles: Record<string, string>,
): { files: number; additions: number; deletions: number } {
  const diffs = diffTrees(oldFiles, newFiles)
  return {
    files: diffs.length,
    additions: diffs.reduce((sum, d) => sum + d.additions, 0),
    deletions: diffs.reduce((sum, d) => sum + d.deletions, 0),
  }
}

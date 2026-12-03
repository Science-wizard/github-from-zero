import { useEffect, useMemo, useState } from 'react'
import { Check, FilePlus2, Minus, Plus, Trash2, Undo2 } from 'lucide-react'
import {
  deleteWorkingFile,
  fileStatus,
  getStatus,
  stagePath,
  unstagePath,
  writeWorkingFile,
  type RepoState,
} from '../lib/git'
import { cx, RichText } from './ui'

const BADGE: Record<string, { letter: string; cls: string; title: string }> = {
  staged: { letter: 'S', cls: 'staged', title: 'Staged for the next commit' },
  modified: { letter: 'M', cls: 'modified', title: 'Changed, not staged' },
  untracked: { letter: 'U', cls: 'untracked', title: 'New file, untracked' },
  conflict: { letter: '!', cls: 'conflict', title: 'Merge conflict — resolve me' },
  deleted: { letter: 'D', cls: 'conflict', title: 'Deleted, not staged' },
  clean: { letter: '·', cls: 'clean', title: 'Committed and clean' },
}

export function FilePanel({
  state,
  onChange,
}: {
  state: RepoState
  onChange: (state: RepoState) => void
}) {
  const status = getStatus(state)
  const paths = useMemo(() => {
    const set = new Set([...Object.keys(state.files), ...Object.keys(state.index)])
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [state.files, state.index])
  const [selected, setSelected] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')

  useEffect(() => {
    if (selected && paths.includes(selected)) return
    setSelected(paths[0] ?? null)
  }, [paths, selected])

  const content = selected && selected in state.files ? state.files[selected] : ''
  const selectedStatus = selected ? fileStatus(state, selected) : 'clean'
  const isStaged = selected ? status.staged.some((c) => c.path === selected) : false

  function createFile() {
    const path = newName.trim().replace(/^\/+/, '')
    if (!path) return
    const next = path in state.files ? state : writeWorkingFile(state, path, '')
    onChange(next)
    setSelected(path)
    setNewName('')
    setCreating(false)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-white/[0.05] px-3 py-1.5">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6b7c92]">working tree</span>
        <span className="font-mono text-[9px] text-[#4c5d72]">{paths.length} files</span>
        <button
          className="icon-btn ml-auto !p-1"
          onClick={() => setCreating((value) => !value)}
          title="New file"
          aria-label="New file"
        >
          <FilePlus2 size={12} />
        </button>
      </div>

      {creating ? (
        <div className="flex items-center gap-1 border-b border-white/[0.05] bg-white/[0.02] px-2 py-1.5">
          <input
            autoFocus
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') createFile()
              if (event.key === 'Escape') {
                setCreating(false)
                setNewName('')
              }
            }}
            placeholder="notes.md"
            className="min-w-0 flex-1 rounded border border-white/[0.1] bg-[#05080e] px-2 py-1 font-mono text-[10px] text-[#d7e2ef] outline-none focus:border-[#7cf29b]/40"
          />
          <button className="btn btn-soft btn-sm !px-2 !py-1" onClick={createFile}>
            <Plus size={11} /> Add
          </button>
        </div>
      ) : null}

      <div className="scroll-thin max-h-[172px] min-h-0 overflow-y-auto p-1.5">
        {paths.length === 0 ? (
          <div className="px-2 py-4 text-center font-mono text-[10px] text-[#586980]">
            No files yet. Use the + button, or <span className="text-[#7cf29b]">touch README.md</span>.
          </div>
        ) : (
          paths.map((path) => {
            const fileState = fileStatus(state, path)
            const badge = BADGE[fileState] ?? BADGE.clean
            const staged = status.staged.some((c) => c.path === path)
            return (
              <div
                key={path}
                className={cx('file-row', selected === path && 'selected')}
                onClick={() => setSelected(path)}
              >
                <span className={cx('file-badge', badge.cls)} title={badge.title}>
                  {badge.letter}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-[#c3cede]">{path}</span>
                {staged ? (
                  <button
                    className="icon-btn !p-0.5 text-[#7cf29b]"
                    title="Unstage"
                    aria-label={`Unstage ${path}`}
                    onClick={(event) => {
                      event.stopPropagation()
                      onChange(unstagePath(state, path))
                    }}
                  >
                    <Undo2 size={11} />
                  </button>
                ) : (
                  <button
                    className="icon-btn !p-0.5"
                    title="Stage"
                    aria-label={`Stage ${path}`}
                    onClick={(event) => {
                      event.stopPropagation()
                      onChange(stagePath(state, path))
                    }}
                  >
                    <Plus size={11} />
                  </button>
                )}
                <button
                  className="icon-btn !p-0.5"
                  title="Delete file"
                  aria-label={`Delete ${path}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    onChange(deleteWorkingFile(state, path))
                  }}
                >
                  <Trash2 size={10} />
                </button>
              </div>
            )
          })
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col border-t border-white/[0.05] p-2">
        {selected ? (
          <>
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] text-[#eef6ff]">{selected}</span>
              {selectedStatus === 'conflict' ? (
                <span className="rounded bg-[#fb7185]/15 px-1.5 py-0.5 font-mono text-[8.5px] text-[#fb7185]">unmerged</span>
              ) : null}
              <div className="ml-auto flex items-center gap-1">
                {isStaged ? (
                  <button className="btn btn-ghost btn-sm !px-2 !py-1" onClick={() => onChange(unstagePath(state, selected))}>
                    <Minus size={10} /> Unstage
                  </button>
                ) : (
                  <button className="btn btn-soft btn-sm !px-2 !py-1" onClick={() => onChange(stagePath(state, selected))}>
                    <Check size={10} /> Stage
                  </button>
                )}
              </div>
            </div>
            <textarea
              key={selected}
              className="editor scroll-thin min-h-[120px] flex-1"
              value={content}
              spellCheck={false}
              onChange={(event) => onChange(writeWorkingFile(state, selected, event.target.value))}
              placeholder="Write something here, then stage it."
              aria-label={`Edit ${selected}`}
            />
            <div className="mt-1.5 flex items-center gap-2">
              <span className="font-mono text-[8.5px] text-[#586980]">saved to the working tree as you type</span>
              <span className="ml-auto font-mono text-[8.5px] text-[#586980]">
                {content.split('\n').length} lines
              </span>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center px-4 text-center text-[11px] text-[#586980]">
            <span>
              Select a file to edit it. Changes appear in <RichText text="`git status`" /> immediately.
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

import { useRef, type KeyboardEvent } from 'react'
import { focusRing } from '~/ui/styles'

export type EditorView = 'edit' | 'preview'

const VIEWS: { id: EditorView; label: string }[] = [
  { id: 'edit', label: 'Edit' },
  { id: 'preview', label: 'Preview' },
]

export const tabId = (view: EditorView) => `editor-tab-${view}`
export const panelId = (view: EditorView) => `editor-panel-${view}`

type EditorTabsProps = {
  view: EditorView
  onChange: (view: EditorView) => void
}

/** The Edit and Preview tabs of the small-screen layout (the ARIA tabs pattern, arrow keys move). */
export function EditorTabs({ view, onChange }: EditorTabsProps) {
  const refs = useRef(new Map<EditorView, HTMLButtonElement>())

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = VIEWS.findIndex((item) => item.id === view)
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    const target = event.key === 'Home' ? VIEWS[0] : event.key === 'End' ? VIEWS.at(-1) : step ? VIEWS[(index + step + VIEWS.length) % VIEWS.length] : undefined
    if (!target) return
    event.preventDefault()
    onChange(target.id)
    refs.current.get(target.id)?.focus()
  }

  return (
    <div role="tablist" aria-label="Editor view" onKeyDown={onKeyDown} className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
      {VIEWS.map((item) => {
        const selected = item.id === view
        return (
          <button
            key={item.id}
            ref={(button) => {
              if (button) refs.current.set(item.id, button)
            }}
            type="button"
            role="tab"
            id={tabId(item.id)}
            aria-selected={selected}
            aria-controls={panelId(item.id)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={[
              'min-h-10 rounded-lg text-sm font-semibold',
              selected
                ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-500 dark:bg-slate-950 dark:text-white dark:ring-slate-400'
                : 'text-slate-700 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-slate-700',
              focusRing,
            ].join(' ')}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

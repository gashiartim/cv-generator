import { Check, RotateCcw, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FocusEvent, type FormEvent, type KeyboardEvent } from 'react'
import { iconButtonClass, inputClass } from '~/ui/styles'

type SectionTitleFormProps = {
  title: string
  defaultTitle: string
  /**
   * The draft title; an empty draft means the default title. `focusMoved`:
   * the user left the form (Tab, a click elsewhere), so the focus is already
   * where the user wants it and must stay there.
   */
  onSave: (title: string, how: { focusMoved: boolean }) => void
  onCancel: () => void
}

/**
 * The inline title field of a section. It covers the section header (the
 * panel is `relative`). Enter or leaving the field saves, Escape cancels,
 * "Reset" saves the default title. An empty field gives the default title.
 */
export function SectionTitleForm({ title, defaultTitle, onSave, onCancel }: SectionTitleFormProps) {
  const [draft, setDraft] = useState(title)
  const inputRef = useRef<HTMLInputElement>(null)
  /** Set after the first save or cancel, so a later blur does nothing. */
  const done = useRef(false)
  const hintId = useId()

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  function finish(action: () => void) {
    if (done.current) return
    done.current = true
    action()
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    finish(() => onSave(draft, { focusMoved: false }))
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    finish(onCancel)
  }

  // Leaving the form (not moving to one of its buttons) saves, as in other inline editors.
  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) finish(() => onSave(draft, { focusMoved: true }))
  }

  return (
    <form
      onSubmit={submit}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      className="absolute inset-x-3 top-3 z-10 flex min-h-11 items-center gap-0.5 rounded-lg bg-white dark:bg-slate-900"
    >
      <input
        ref={inputRef}
        className={`${inputClass} min-w-0 flex-1`}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={defaultTitle}
        aria-label="Section title"
        aria-describedby={hintId}
        autoComplete="off"
        enterKeyHint="done"
      />
      <span id={hintId} className="sr-only">
        Enter saves, Escape cancels. With no title, the section is called {defaultTitle}.
      </span>
      <button type="submit" className={iconButtonClass} aria-label="Save title" title="Save (Enter)">
        <Check aria-hidden className="size-4" />
      </button>
      <button
        type="button"
        className={iconButtonClass}
        disabled={title === defaultTitle}
        onClick={() => finish(() => onSave('', { focusMoved: false }))}
        aria-label={`Reset to the default title, ${defaultTitle}`}
        title={`Reset to "${defaultTitle}"`}
      >
        <RotateCcw aria-hidden className="size-4" />
      </button>
      <button
        type="button"
        className={iconButtonClass}
        onClick={() => finish(onCancel)}
        aria-label="Cancel rename"
        title="Cancel (Escape)"
      >
        <X aria-hidden className="size-4" />
      </button>
    </form>
  )
}

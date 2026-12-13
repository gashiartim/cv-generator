import { useEffect, useRef, type FocusEvent, type KeyboardEvent } from 'react'
import type { UndoHold, UndoNotice } from '~/ui/removal/undo-controller'
import { UNDO_KEYSHORTCUTS } from '~/ui/removal/undo-shortcut'
import { useKeepFocusClear } from '~/ui/removal/use-keep-focus-clear'

export type UndoMessageProps = {
  notice: UndoNotice
  onUndo: () => void
  onDismiss: () => void
  onHold: (reason: UndoHold) => void
  onRelease: (reason: UndoHold) => void
}

const messageButtonClass = [
  'inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-semibold',
  'text-white hover:bg-white/15 disabled:cursor-wait disabled:opacity-70',
  'dark:text-slate-900 dark:hover:bg-slate-900/10',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 dark:focus-visible:outline-blue-700',
].join(' ')

/**
 * The message after a delete: "<noun> deleted" with Undo and Dismiss. A fixed
 * region at the bottom of the window (out of the page flow, so the layout does
 * not move), a landmark named "Undo". It reports when the pointer is over it
 * or the focus is in it (`onHold`, `onRelease`), for a controller with a time
 * limit. It never covers the focused element
 * (`useKeepFocusClear`). Escape closes it. When the user closes it from
 * inside, the focus goes back to where it was before.
 */
export function UndoMessage({ notice, onUndo, onDismiss, onHold, onRelease }: UndoMessageProps) {
  const regionRef = useRef<HTMLElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)
  useKeepFocusClear(regionRef)

  // React fires no blur when an element unmounts: end the holds here.
  useEffect(
    () => () => {
      onRelease('pointer')
      onRelease('focus')
    },
    [onRelease],
  )

  function contains(node: EventTarget | null) {
    return node instanceof Node && (regionRef.current?.contains(node) ?? false)
  }

  /** Before the focused button goes away, give the focus back to where the user was. */
  function leaveFocus() {
    if (!contains(document.activeElement)) return
    const target = returnTo.current
    if (target?.isConnected) target.focus()
    else (document.activeElement as HTMLElement | null)?.blur()
  }

  function onFocus(event: FocusEvent) {
    if (!contains(event.relatedTarget)) returnTo.current = event.relatedTarget as HTMLElement | null
    onHold('focus')
  }

  function onBlur(event: FocusEvent) {
    if (!contains(event.relatedTarget)) onRelease('focus')
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    event.stopPropagation()
    leaveFocus()
    onDismiss()
  }

  const deleted = notice.kind === 'deleted'
  return (
    <section
      ref={regionRef}
      aria-label="Undo"
      className="fixed bottom-4 left-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl bg-slate-900 py-2 pl-4 pr-2 text-sm text-white shadow-lg ring-1 ring-black/10 sm:max-w-sm dark:bg-white dark:text-slate-900 dark:ring-white/20"
      onMouseEnter={() => onHold('pointer')}
      onMouseLeave={() => onRelease('pointer')}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      <p className="min-w-0 flex-1 py-1.5">{deleted ? `${notice.noun} deleted` : `${notice.noun} could not be restored`}</p>
      {deleted && (
        <button
          type="button"
          className={messageButtonClass}
          disabled={notice.restoring}
          aria-keyshortcuts={UNDO_KEYSHORTCUTS}
          title="Undo (Ctrl+Z or ⌘Z)"
          onClick={() => {
            leaveFocus()
            onUndo()
          }}
        >
          Undo
        </button>
      )}
      <button
        type="button"
        className={messageButtonClass}
        aria-label="Dismiss message"
        onClick={() => {
          leaveFocus()
          onDismiss()
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
        </svg>
      </button>
    </section>
  )
}

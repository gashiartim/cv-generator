import { AlertTriangle, Check, Loader2 } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { hasUnsavedProblem, type ConflictChoice, type SaveStatus } from '~/editor/state/editor-store'
import { useFlushSave, useResolveConflict, useSaveStatus } from '~/editor/state/editor-store-context'
import { BackLink } from '~/editor/shell/back-link'
import { useAnnounce } from '~/ui/announcer'

const LABELS: Record<'saved' | 'pending' | 'saving', string> = {
  saved: 'Saved in this browser',
  pending: 'Saving…',
  saving: 'Saving…',
}

const problemButtonClass =
  'min-h-9 rounded-md px-2 font-semibold underline underline-offset-2 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700 dark:hover:bg-red-950'

/**
 * The autosave status. There is no save button: each change is saved
 * automatically. The normal status is not announced (it changes on each
 * keystroke); only a problem (an alert) and its end are. One container stays
 * for all states: when a problem ends after the user chose an action here,
 * the focus moves to it, so a keyboard user does not lose the place.
 */
export function SaveStatusIndicator() {
  const status = useSaveStatus()
  const retry = useFlushSave()
  const resolveConflict = useResolveConflict()
  const announce = useAnnounce()
  const box = useRef<HTMLDivElement>(null)
  const hadProblem = useRef(false)
  /** The user acted in this box while there was a problem: keep the focus here. */
  const actedHere = useRef(false)
  /** The user chose "Use the other version": this session's changes were dropped, not saved. */
  const discarded = useRef(false)

  useEffect(() => {
    if (hasUnsavedProblem(status)) {
      hadProblem.current = true
      return
    }
    if (status.kind !== 'saved' && !actedHere.current) return
    if (actedHere.current && box.current && !box.current.contains(document.activeElement)) box.current.focus()
    if (status.kind !== 'saved' || !hadProblem.current) return
    hadProblem.current = false
    actedHere.current = false
    announce(
      discarded.current
        ? 'The other version is open. Your changes in this tab were discarded.'
        : 'Your changes are saved',
    )
    discarded.current = false
  }, [status, announce])

  function act(action: () => Promise<unknown>) {
    actedHere.current = true
    void action()
  }

  function choose(choice: ConflictChoice) {
    discarded.current = choice === 'use-saved'
    act(() => resolveConflict(choice))
  }

  return (
    <div ref={box} tabIndex={-1} className="rounded-md outline-none focus-visible:outline-2 focus-visible:outline-blue-600">
      <StatusContent status={status} onRetry={() => act(retry)} onChoose={choose} />
    </div>
  )
}

type StatusContentProps = {
  status: SaveStatus
  onRetry: () => void
  onChoose: (choice: ConflictChoice) => void
}

function StatusContent({ status, onRetry, onChoose }: StatusContentProps) {
  switch (status.kind) {
    case 'failed':
      return (
        <Problem text="Your last changes are not saved.">
          <button type="button" onClick={onRetry} className={problemButtonClass}>
            Try again
          </button>
        </Problem>
      )
    case 'conflict':
      return (
        <Problem text="This CV was changed in another tab. Your changes here are not saved yet.">
          <button type="button" onClick={() => onChoose('keep-mine')} className={problemButtonClass}>
            Keep my version
          </button>
          <button type="button" onClick={() => onChoose('use-saved')} className={problemButtonClass}>
            Use the other version
          </button>
        </Problem>
      )
    case 'unavailable':
      return (
        <Problem text="This CV was deleted (in another tab or in the CV list). Your changes here are not saved, and they are lost when you leave this page.">
          <button type="button" onClick={() => onChoose('keep-mine')} className={problemButtonClass}>
            Keep my version
          </button>
        </Problem>
      )
    case 'newer-version':
      return (
        <Problem text="A newer version of CraftCV saved this CV, so this page cannot open or save it. Nothing was overwritten. To keep your changes here, export a backup file. Reload the page to get the newer version (your changes here are then lost).">
          <BackLink />
        </Problem>
      )
    case 'deleted':
      return (
        <Problem text="This CV was deleted (in another tab or in the CV list). Changes here are not saved.">
          <BackLink />
        </Problem>
      )
    default:
      return <NormalStatus kind={status.kind} />
  }
}

function Problem({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-red-700 dark:text-red-300">
      <AlertTriangle aria-hidden className="size-4 shrink-0" />
      <span>{text}</span>
      {children}
    </div>
  )
}

function NormalStatus({ kind }: { kind: 'saved' | 'pending' | 'saving' }) {
  return (
    <p className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
      {kind === 'saved' ? (
        <Check aria-hidden className="size-4 text-emerald-700 dark:text-emerald-400" />
      ) : (
        <Loader2 aria-hidden className="size-4 animate-spin motion-reduce:animate-none" />
      )}
      <span>{LABELS[kind]}</span>
    </p>
  )
}

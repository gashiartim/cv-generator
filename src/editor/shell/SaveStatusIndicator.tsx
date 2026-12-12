import { AlertTriangle, Check, Loader2 } from 'lucide-react'
import type { SaveStatus } from '~/editor/state/editor-store'
import { useFlushSave, useSaveStatus } from '~/editor/state/editor-store-context'

const LABELS: Record<Exclude<SaveStatus['kind'], 'failed'>, string> = {
  saved: 'Saved in this browser',
  pending: 'Saving…',
  saving: 'Saving…',
}

/** The autosave status. There is no save button: each change is saved automatically. */
export function SaveStatusIndicator() {
  const status = useSaveStatus()
  const retry = useFlushSave()

  if (status.kind === 'failed') {
    return (
      <div role="alert" className="flex items-center gap-2 text-sm text-red-700 dark:text-red-300">
        <AlertTriangle aria-hidden className="size-4 shrink-0" />
        <span>Your last changes are not saved.</span>
        <button
          type="button"
          onClick={() => void retry()}
          className="min-h-9 rounded-md px-2 font-semibold underline underline-offset-2 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700 dark:hover:bg-red-950"
        >
          Try again
        </button>
      </div>
    )
  }

  const busy = status.kind !== 'saved'
  return (
    <p role="status" className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
      {busy ? (
        <Loader2 aria-hidden className="size-4 animate-spin motion-reduce:animate-none" />
      ) : (
        <Check aria-hidden className="size-4 text-emerald-700 dark:text-emerald-400" />
      )}
      <span>{LABELS[status.kind]}</span>
    </p>
  )
}

import { AlertTriangle, Check, Loader2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { SaveStatus } from '~/editor/state/editor-store'
import { useFlushSave, useResolveConflict, useSaveStatus } from '~/editor/state/editor-store-context'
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
 * keystroke); only a problem (an alert) and the save after a problem are.
 */
export function SaveStatusIndicator() {
  const status = useSaveStatus()
  const retry = useFlushSave()
  const resolveConflict = useResolveConflict()
  const announce = useAnnounce()
  const hadProblem = useRef(false)

  useEffect(() => {
    if (status.kind === 'failed' || status.kind === 'conflict') hadProblem.current = true
    else if (status.kind === 'saved' && hadProblem.current) {
      hadProblem.current = false
      announce('Your changes are saved')
    }
  }, [status, announce])

  if (status.kind === 'failed') {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-red-700 dark:text-red-300">
        <AlertTriangle aria-hidden className="size-4 shrink-0" />
        <span>Your last changes are not saved.</span>
        <button type="button" onClick={() => void retry()} className={problemButtonClass}>
          Try again
        </button>
      </div>
    )
  }

  if (status.kind === 'conflict') {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-red-700 dark:text-red-300">
        <AlertTriangle aria-hidden className="size-4 shrink-0" />
        <span>This CV was changed in another tab. Your changes here are not saved yet.</span>
        <button type="button" onClick={() => void resolveConflict('keep-mine')} className={problemButtonClass}>
          Keep my version
        </button>
        <button type="button" onClick={() => void resolveConflict('use-saved')} className={problemButtonClass}>
          Use the other version
        </button>
      </div>
    )
  }

  return <NormalStatus kind={status.kind} />
}

function NormalStatus({ kind }: { kind: Exclude<SaveStatus['kind'], 'failed' | 'conflict'> }) {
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

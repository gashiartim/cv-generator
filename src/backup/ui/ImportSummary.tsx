import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { useId } from 'react'
import type { ImportOutcome } from '~/backup/import-backup'
import { importOutcomeMessage, importSummaryText } from '~/backup/import-messages'
import { iconButtonClass } from '~/ui/styles'

type ImportSummaryProps = {
  outcomes: readonly ImportOutcome[]
  onClose: () => void
}

/**
 * The result of an import: one line per file, imported or not (with the
 * reason). The caller announces `importSummaryText`; this shows the details.
 * Escape closes it.
 */
export function ImportSummary({ outcomes, onClose }: ImportSummaryProps) {
  const titleId = useId()
  const failed = outcomes.some((outcome) => outcome.status === 'skipped')
  return (
    <section
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
      className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm shadow-sm ${
        failed
          ? 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100'
          : 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100'
      }`}
    >
      <div className="min-w-0 flex-1">
        <h2 id={titleId} className="font-semibold">
          {importSummaryText(outcomes)}
        </h2>
        <ul className="mt-1 flex flex-col gap-1">
          {outcomes.map((outcome, index) => {
            const Icon = outcome.status === 'imported' ? CircleCheck : CircleAlert
            return (
              <li key={index} className="flex items-start gap-2 break-words">
                <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span className="min-w-0">{importOutcomeMessage(outcome)}</span>
              </li>
            )
          })}
        </ul>
      </div>
      <button type="button" className={`${iconButtonClass} -my-1 -mr-2`} aria-label="Close the import result" onClick={onClose}>
        <X aria-hidden className="size-4" />
      </button>
    </section>
  )
}

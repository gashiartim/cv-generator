import { CircleAlert, CircleCheck, CircleX, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import { useId } from 'react'
import type { ImportOutcome } from '~/backup/import-backup'
import { importOutcomeMessage, importSummaryText, importSummaryTone, type ImportSummaryTone } from '~/backup/import-messages'
import { iconButtonClass } from '~/ui/styles'

type ImportSummaryProps = {
  outcomes: readonly ImportOutcome[]
  onClose: () => void
}

/**
 * The look of each result. The colour is never the only sign: the title says
 * the counts and the icon differs. Text contrast (computed from the Tailwind
 * oklch values): light 900 on 50 is 8.8:1 or more, dark 100 on 950 is 13.2:1 or more.
 */
const tones: Record<ImportSummaryTone, { className: string; Icon: LucideIcon }> = {
  success: {
    className: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100',
    Icon: CircleCheck,
  },
  partial: {
    className: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100',
    Icon: TriangleAlert,
  },
  failed: {
    className: 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100',
    Icon: CircleX,
  },
}

/**
 * The result of an import: one line per file, imported or not (with the
 * reason). The caller announces `importSummaryText`; this shows the details.
 * Escape closes it.
 */
export function ImportSummary({ outcomes, onClose }: ImportSummaryProps) {
  const titleId = useId()
  const tone = importSummaryTone(outcomes)
  const { className, Icon: ToneIcon } = tones[tone]
  return (
    <section
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
      data-tone={tone}
      className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm shadow-sm ${className}`}
    >
      <ToneIcon aria-hidden className="mt-0.5 size-5 shrink-0" />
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

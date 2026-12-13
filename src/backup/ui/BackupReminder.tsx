import { ShieldAlert, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { CV } from '~/cv'
import { needsBackup } from '~/backup/backup-reminder'
import { EXPORT_BACKUP_ATTRIBUTE } from '~/backup/ui/ExportBackupAction'
import { useExportBackup } from '~/backup/ui/use-export-backup'
import { focusRing } from '~/ui/styles'

/**
 * The backup reminder on a card of the CV list: it shows when the CV has
 * changes after its last Backup file export. It blocks nothing. The user can
 * export from it or hide it; a hidden reminder comes back after the next
 * change of the CV.
 */
export function BackupReminder({ cv }: { cv: CV }) {
  const { exportCV } = useExportBackup()
  const [hiddenFor, setHiddenFor] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  if (!needsBackup(cv) || hiddenFor === cv.updatedAt) return null

  /** The reminder goes away: the focus goes to the export action of the same card. */
  function focusCardExport() {
    ref.current?.closest('article')?.querySelector<HTMLElement>(`[${EXPORT_BACKUP_ATTRIBUTE}]`)?.focus()
  }

  const text = cv.lastBackupAt === null ? 'No backup file yet.' : 'Changed after the last backup file.'

  return (
    <div
      ref={ref}
      className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 py-1 pr-1 pl-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
    >
      <ShieldAlert aria-hidden className="size-4 shrink-0" />
      <p className="min-w-0 flex-1">
        {text}{' '}
        <button
          type="button"
          className={`min-h-6 rounded-sm font-semibold underline underline-offset-2 hover:no-underline ${focusRing}`}
          onClick={() => {
            focusCardExport()
            void exportCV(cv)
          }}
        >
          Export now<span className="sr-only">: {cv.name}</span>
        </button>
      </p>
      <button
        type="button"
        className={`inline-flex size-7 shrink-0 items-center justify-center rounded-md hover:bg-amber-100 dark:hover:bg-amber-900 ${focusRing}`}
        aria-label={`Hide the backup reminder of ${cv.name}`}
        title="Hide reminder"
        onClick={() => {
          focusCardExport()
          setHiddenFor(cv.updatedAt)
        }}
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  )
}

import { FileDown } from 'lucide-react'
import type { CV } from '~/cv'
import { useExportBackup } from '~/backup/ui/use-export-backup'
import { iconButtonClass } from '~/ui/styles'

/** Marks the export button of a card, so the backup reminder can give it the focus. */
export const EXPORT_BACKUP_ATTRIBUTE = 'data-export-backup'

/** The export of one saved CV as a Backup file: an action of its card in the CV list. */
export function ExportBackupAction({ cv }: { cv: CV }) {
  const { exportCV } = useExportBackup()
  return (
    <button
      type="button"
      {...{ [EXPORT_BACKUP_ATTRIBUTE]: '' }}
      className={iconButtonClass}
      aria-label={`Export backup file of ${cv.name}`}
      title="Export backup file"
      onClick={() => void exportCV(cv)}
    >
      <FileDown aria-hidden className="size-4" />
    </button>
  )
}

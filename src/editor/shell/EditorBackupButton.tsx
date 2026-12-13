import { FileDown } from 'lucide-react'
import { useRef } from 'react'
import { useRepositoryServices } from '~/app/app-services'
import { useExportBackup } from '~/backup'
import { hasSameContent } from '~/cv'
import { useCVSelector, useFlushSave } from '~/editor/state/editor-store-context'
import { secondaryButtonClass } from '~/ui/styles'

/**
 * Exports the CV of the editor as a Backup file. It saves first; when the
 * saved CV is the one on the screen, it exports that one and stores the
 * backup time (the CV list then shows no reminder). Else (a failed save or a
 * conflict) it exports the CV on the screen and stores nothing.
 */
export function EditorBackupButton() {
  const cv = useCVSelector((current) => current)
  const latest = useRef(cv)
  latest.current = cv
  const flush = useFlushSave()
  const { repository } = useRepositoryServices()
  const { exportCV, busy } = useExportBackup()

  async function onExport() {
    await flush().catch(() => undefined)
    const onScreen = latest.current
    const stored = await repository.get(onScreen.id).catch(() => null)
    if (stored && hasSameContent(stored, onScreen)) await exportCV(stored)
    else await exportCV(onScreen, { store: false })
  }

  return (
    <button
      type="button"
      className={secondaryButtonClass}
      aria-busy={busy}
      onClick={() => {
        if (!busy) void onExport()
      }}
    >
      <FileDown aria-hidden className="size-4" />
      Export backup file
    </button>
  )
}

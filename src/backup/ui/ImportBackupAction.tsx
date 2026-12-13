import { FileUp } from 'lucide-react'
import { useRef } from 'react'
import { BackupFileInput } from '~/backup/ui/BackupFileInput'
import { ImportSummary } from '~/backup/ui/ImportSummary'
import { useImportBackups } from '~/backup/ui/use-import-backups'
import { secondaryButtonClass } from '~/ui/styles'

/**
 * The import of one or more Backup files from the CV list. Each file becomes
 * a new CV; nothing is replaced. The result shows below the button until the
 * user closes it, and is announced. On a narrow screen it is in the page
 * flow (an overlay aligned to the button would go out of the window, WCAG 1.4.10).
 */
export function ImportBackupAction() {
  const { importFiles, outcomes, clear, busy } = useImportBackups()
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  function close() {
    clear()
    button.current?.focus()
  }

  return (
    <div className="relative">
      <button
        ref={button}
        type="button"
        className={secondaryButtonClass}
        aria-busy={busy}
        onClick={() => {
          if (!busy) input.current?.click()
        }}
      >
        <FileUp aria-hidden className="size-4" />
        Import backup file
      </button>
      <BackupFileInput ref={input} multiple label="Backup files to import" onFiles={(files) => void importFiles(files)} />
      {outcomes ? (
        <div className="mt-2 w-[min(26rem,calc(100vw-2rem))] sm:absolute sm:top-full sm:right-0 sm:z-20">
          <ImportSummary outcomes={outcomes} onClose={close} />
        </div>
      ) : null}
    </div>
  )
}

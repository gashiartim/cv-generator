import { FileUp } from 'lucide-react'
import { useRef, useState } from 'react'
import { useAnalytics, useNewCVServices } from '~/app/app-services'
import type { ChosenFile } from '~/backup/chosen-file'
import { readBackupFromFile } from '~/backup/import-backup'
import { importFailureMessage } from '~/backup/import-messages'
import { storeImportedCV } from '~/backup/imported-cv'
import { BackupFileInput } from '~/backup/ui/BackupFileInput'
import type { CV } from '~/cv'
import type { CVCreator } from '~/storage'
import { ChoiceButton } from '~/ui/ChoiceButton'

/** The props of a choice of the start screen (`StartChoiceProps` of the CV list, declared here by shape). */
type BackupFileChoiceProps = {
  /** Runs the store step, tells the other tabs and opens the stored CV. */
  create: (store: (repository: CVCreator) => Promise<CV>) => Promise<void>
  disabled: boolean
}

/**
 * Starts from a Backup file (a choice of the start screen): the CV of the
 * file becomes a new CV (a copy when a CV with its id is already saved, with
 * the one id rule of each import, `storeImportedCV`) and opens in the editor.
 * A file that is not a valid Backup file gives a message and changes nothing.
 */
export function BackupFileChoice({ create, disabled }: BackupFileChoiceProps) {
  const { clock, newId, locale } = useNewCVServices()
  const analytics = useAnalytics()
  const input = useRef<HTMLInputElement>(null)
  const [problem, setProblem] = useState<string | null>(null)

  async function start([file]: ChosenFile[]) {
    if (!file) return
    setProblem(null)
    const now = clock.now()
    const read = await readBackupFromFile(file, { now, newId, locale })
    if (!read.ok) return setProblem(importFailureMessage(file.name, read.reason))
    analytics.event('backup-imported')
    await create((repository) => storeImportedCV(repository, read.cv, { now, newId }))
  }

  return (
    <div className="flex h-full flex-col gap-2">
      <ChoiceButton
        Icon={FileUp}
        title="Backup file"
        description="Restore a CV from a backup file (.json) that you exported before."
        disabled={disabled}
        onClick={() => input.current?.click()}
      />
      <BackupFileInput ref={input} label="Backup file to start from" onFiles={(files) => void start(files)} />
      {problem ? (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          {problem}
        </p>
      ) : null}
    </div>
  )
}

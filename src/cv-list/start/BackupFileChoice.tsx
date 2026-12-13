import { FileUp } from 'lucide-react'
import { useRef, useState } from 'react'
import { useAnalytics, useNewCVServices, useRepositoryServices } from '~/app/app-services'
import { BackupFileInput, chooseImportedCV, importFailureMessage, readBackupFromFile, type ChosenFile } from '~/backup'
import { ChoiceButton } from '~/cv-list/start/ChoiceButton'
import type { StartChoiceProps } from '~/cv-list/start/start-choice'

/**
 * Starts from a Backup file: the CV of the file becomes a new CV (a copy
 * when a CV with its id is already saved) and opens in the editor. A file
 * that is not a valid Backup file gives a message and changes nothing.
 */
export function BackupFileChoice({ create, disabled }: StartChoiceProps) {
  const { repository } = useRepositoryServices()
  const { clock, newId, locale } = useNewCVServices()
  const analytics = useAnalytics()
  const input = useRef<HTMLInputElement>(null)
  const [problem, setProblem] = useState<string | null>(null)

  async function start([file]: ChosenFile[]) {
    if (!file) return
    setProblem(null)
    const context = { now: clock.now(), newId, locale }
    const read = await readBackupFromFile(file, context)
    if (!read.ok) return setProblem(importFailureMessage(file.name, read.reason))
    analytics.event('backup-imported')
    await create(await chooseImportedCV(repository, read.cv, context))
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

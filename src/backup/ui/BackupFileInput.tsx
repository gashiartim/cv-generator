import type { Ref } from 'react'
import { BACKUP_FILE_EXTENSION, BACKUP_FILE_TYPE } from '~/backup/backup-file'
import type { ChosenFile } from '~/backup/chosen-file'

type BackupFileInputProps = {
  multiple?: boolean
  /** The files that the user selected (none when the user cancels). */
  onFiles: (files: ChosenFile[]) => void
  /** The accessible name, for the test and for a browser that shows the input. */
  label: string
  ref: Ref<HTMLInputElement>
}

/**
 * The hidden file input of an import. A visible button opens it with
 * `ref.current.click()`, so the user sees one clear button. The value is
 * reset after each selection, so the same file can be selected again.
 */
export function BackupFileInput({ multiple = false, onFiles, label, ref }: BackupFileInputProps) {
  return (
    <input
      ref={ref}
      type="file"
      hidden
      aria-label={label}
      accept={`${BACKUP_FILE_EXTENSION},${BACKUP_FILE_TYPE}`}
      multiple={multiple}
      onChange={(event) => {
        const files = Array.from(event.currentTarget.files ?? [])
        event.currentTarget.value = ''
        if (files.length > 0) onFiles(files)
      }}
    />
  )
}

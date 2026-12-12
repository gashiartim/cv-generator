import { ImagePlus, Trash2, UserRound } from 'lucide-react'
import { useId, useRef, type ChangeEvent } from 'react'
import { usePhotoActions } from '~/editor/actions/photo-actions'
import { PHOTO_FILE_TYPES, PHOTO_PROBLEM_MESSAGES } from '~/editor/contact/photo/photo-messages'
import { TemplatePhotoNote } from '~/editor/contact/photo/TemplatePhotoNote'
import { usePhotoUpload } from '~/editor/contact/photo/use-photo-upload'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { useAnnounce } from '~/ui/announcer'
import { useReportRemoval } from '~/ui/removal/removal-reporter'
import { descriptionClass, focusRing, labelClass, secondaryButtonClass } from '~/ui/styles'

const dangerButtonClass = [
  secondaryButtonClass,
  'hover:border-red-300 hover:bg-red-50 hover:text-red-800 dark:hover:border-red-800 dark:hover:bg-red-950 dark:hover:text-red-200',
].join(' ')

/**
 * The optional photo of the contact details: add, replace, remove, and show
 * or hide it on the CV (hidden by default). The file is resized in the
 * browser; the photo never leaves the browser.
 */
export function PhotoField() {
  const photo = useCVSelector((cv) => cv.contactDetails.photo)
  const showPhoto = useCVSelector((cv) => cv.contactDetails.showPhoto)
  const actions = usePhotoActions()
  const upload = usePhotoUpload(actions.setPhoto)
  const announce = useAnnounce()
  const reportRemoval = useReportRemoval()
  const fileInput = useRef<HTMLInputElement>(null)
  const chooseButton = useRef<HTMLButtonElement>(null)
  const id = useId()
  const descriptionId = `${id}-description`
  const problemId = `${id}-problem`
  const templateNoteId = `${id}-template-note`

  async function onFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    // So that the same file can be chosen again.
    input.value = ''
    if (!file) return
    const replaced = photo !== null
    if (await upload.choose(file)) {
      announce(
        showPhoto
          ? `Photo ${replaced ? 'replaced' : 'added'}`
          : `Photo ${replaced ? 'replaced' : 'added'}. It is hidden on the CV until you turn on Show photo on the CV.`,
      )
    }
  }

  function onRemove() {
    const removal = actions.removePhoto()
    if (removal) reportRemoval(removal)
    chooseButton.current?.focus()
  }

  return (
    <fieldset className="flex flex-col gap-3" aria-describedby={`${descriptionId} ${templateNoteId}`}>
      <legend className={`${labelClass} mb-1.5`}>Photo (optional)</legend>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
          {photo ? (
            <img src={photo.dataUrl} alt="Your photo" className="size-full object-cover" />
          ) : (
            <UserRound aria-hidden className="size-8 text-slate-500 dark:text-slate-400" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            ref={chooseButton}
            type="button"
            className={`${secondaryButtonClass} disabled:cursor-wait disabled:opacity-70`}
            onClick={() => fileInput.current?.click()}
            disabled={upload.busy}
            aria-describedby={upload.problem ? problemId : undefined}
          >
            <ImagePlus aria-hidden className="size-4" />
            {photo ? 'Replace photo' : 'Add photo'}
          </button>
          {photo ? (
            <button type="button" className={dangerButtonClass} onClick={onRemove} disabled={upload.busy}>
              <Trash2 aria-hidden className="size-4" />
              Remove photo
            </button>
          ) : null}
        </div>
        <input
          ref={fileInput}
          type="file"
          accept={PHOTO_FILE_TYPES}
          className="hidden"
          tabIndex={-1}
          aria-hidden
          onChange={onFileChosen}
        />
      </div>
      <p id={descriptionId} className={descriptionClass}>
        JPEG, PNG or WebP. The photo stays in this browser and in your backup files.
      </p>
      <TemplatePhotoNote id={templateNoteId} />
      {upload.busy ? (
        <p role="status" className="text-sm text-slate-700 dark:text-slate-300">
          Preparing the photo…
        </p>
      ) : null}
      {upload.problem ? (
        <p id={problemId} role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">
          {PHOTO_PROBLEM_MESSAGES[upload.problem]}
        </p>
      ) : null}
      {photo ? (
        <label className="flex min-h-10 w-fit cursor-pointer items-center gap-3 text-sm text-slate-800 dark:text-slate-100">
          <input
            type="checkbox"
            role="switch"
            checked={showPhoto}
            onChange={(event) => actions.setShowPhoto(event.target.checked)}
            className={`size-5 cursor-pointer rounded accent-blue-600 ${focusRing}`}
          />
          Show photo on the CV
        </label>
      ) : null}
    </fieldset>
  )
}

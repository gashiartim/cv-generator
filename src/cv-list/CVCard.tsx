import { Copy, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type { CV } from '~/cv'
import type { CVLinkComponent } from '~/cv-list/links'
import { RenameCVForm } from '~/cv-list/RenameCVForm'
import { dangerIconButtonClass, focusRing, iconButtonClass } from '~/ui/styles'

type CVCardProps = {
  cv: Pick<CV, 'id' | 'name' | 'updatedAt'>
  /** The picture of page 1. */
  thumbnail: ReactNode
  /** The date of the last change, as text. */
  changed: string
  CVLink: CVLinkComponent
  onRename: (name: string) => Promise<boolean>
  onDuplicate: () => void
  onDelete: () => void
  /** More actions (icon buttons) of extensions, before Delete. */
  actions?: ReactNode
  /** Notices of extensions, at the bottom of the card. */
  notices?: ReactNode
}

/** The element that gets the focus for this CV (for example after a delete of the CV before it). */
export const cvFocusSelector = (cvId: string) => `[data-cv-name="${CSS.escape(cvId)}"] a`

/** One CV in the CV list: thumbnail, CV name (a link to its editor), date of the last change, and the actions. */
export function CVCard({ cv, thumbnail, changed, CVLink, onRename, onDuplicate, onDelete, actions, notices }: CVCardProps) {
  const nameId = useId()
  const [renaming, setRenaming] = useState(false)
  const renameButton = useRef<HTMLButtonElement>(null)
  const wasRenaming = useRef(false)

  useEffect(() => {
    // After the rename form closes, the focus goes back to the Rename button.
    if (!renaming && wasRenaming.current) renameButton.current?.focus()
    wasRenaming.current = renaming
  }, [renaming])

  return (
    <article
      aria-labelledby={nameId}
      className="flex h-full flex-col gap-3 rounded-2xl bg-surface p-3 shadow-sm ring-1 ring-rule transition-shadow duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-sheet motion-reduce:transition-none"
    >
      <CVLink cvId={cv.id} tabIndex={-1} aria-hidden className="block rounded-xl bg-tint px-6 pt-6">
        {thumbnail}
      </CVLink>
      {renaming ? (
        <>
          <h2 id={nameId} className="sr-only">
            {cv.name}
          </h2>
          <RenameCVForm name={cv.name} onSave={onRename} onClose={() => setRenaming(false)} />
        </>
      ) : (
        <div className="flex flex-wrap items-start gap-1">
          <div className="min-w-0 basis-full px-1">
            <h2 id={nameId} data-cv-name={cv.id} className="font-display text-xl leading-snug font-bold text-ink">
              <CVLink
                cvId={cv.id}
                className={`block rounded-sm [overflow-wrap:anywhere] hover:underline hover:underline-offset-2 ${focusRing}`}
              >
                {cv.name}
              </CVLink>
            </h2>
            <p className="mt-0.5 text-sm text-ink-soft">
              Changed <time dateTime={cv.updatedAt}>{changed}</time>
            </p>
          </div>
          <button
            ref={renameButton}
            type="button"
            className={iconButtonClass}
            aria-label={`Rename ${cv.name}`}
            title="Rename"
            onClick={() => setRenaming(true)}
          >
            <Pencil aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            className={iconButtonClass}
            aria-label={`Duplicate ${cv.name}`}
            title="Duplicate"
            onClick={onDuplicate}
          >
            <Copy aria-hidden className="size-4" />
          </button>
          {actions}
          <button
            type="button"
            className={dangerIconButtonClass}
            aria-label={`Delete ${cv.name}`}
            title="Delete"
            onClick={onDelete}
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      )}
      {notices}
    </article>
  )
}

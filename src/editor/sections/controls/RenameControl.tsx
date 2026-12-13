import { Pencil } from 'lucide-react'
import { useRef, useState } from 'react'
import { useSectionActions } from '~/editor/actions/section-actions'
import { SectionTitleForm } from '~/editor/sections/controls/SectionTitleForm'
import type { SectionPanelActionProps } from '~/editor/sections/section-panel-actions'
import { defaultSectionTitle, titleOrDefault } from '~/editor/sections/section-title'
import { useAnnounce } from '~/ui/announcer'
import { iconButtonClass } from '~/ui/styles'

/**
 * Renames the section in place: the button opens a title field over the
 * section header. Enter saves, Escape cancels; the focus comes back to the
 * button. Leaving the field saves and leaves the focus where the user put it.
 */
export function RenameControl({ section }: SectionPanelActionProps) {
  const [editing, setEditing] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const { rename } = useSectionActions(section.id)
  const announce = useAnnounce()
  const defaultTitle = defaultSectionTitle(section.type)

  function close() {
    setEditing(false)
    buttonRef.current?.focus()
  }

  function save(title: string, { focusMoved }: { focusMoved: boolean }) {
    rename(title)
    const saved = titleOrDefault(section.type, title)
    if (saved !== section.title) announce(`Section renamed to ${saved}`)
    if (focusMoved) setEditing(false)
    else close()
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={iconButtonClass}
        aria-label={`Rename section ${section.title}`}
        title="Rename"
        onClick={() => setEditing(true)}
      >
        <Pencil aria-hidden className="size-4" />
      </button>
      {editing ? (
        <SectionTitleForm title={section.title} defaultTitle={defaultTitle} onSave={save} onCancel={close} />
      ) : null}
    </>
  )
}

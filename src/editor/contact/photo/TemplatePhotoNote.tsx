import { templatePhotoNote } from '~/editor/contact/photo/template-photo-note'
import { useTemplateList } from '~/editor/design/use-template-list'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { descriptionClass } from '~/ui/styles'

/** Tells the user when the selected template does not show the photo. Nothing while the template list loads. */
export function TemplatePhotoNote({ id }: { id: string }) {
  const list = useTemplateList()
  const templateId = useCVSelector((cv) => cv.templateId)
  const note = list.status === 'ready' ? templatePhotoNote(list.value, templateId) : null
  return note ? (
    <p id={id} className={descriptionClass}>
      {note}
    </p>
  ) : null
}

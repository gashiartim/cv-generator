import type { TemplateId } from '~/cv'
import { renderedTemplate } from '~/editor/design/use-template-list'
import type { TemplateSummary } from '~/render'

function orList(names: readonly string[]): string {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`
}

/**
 * The note for the photo field when the selected template does not show a
 * photo, with the templates that do. Null when the template shows the photo
 * (or is not known).
 */
export function templatePhotoNote(list: readonly TemplateSummary[], templateId: TemplateId): string | null {
  const current = renderedTemplate(list, templateId)
  if (!current || current.showsPhoto) return null
  const withPhoto = list.filter((template) => template.showsPhoto).map((template) => template.name)
  const note = `The selected template, ${current.name}, does not show a photo.`
  return withPhoto.length > 0 ? `${note} To show your photo, select ${orList(withPhoto)} under Template and style.` : note
}

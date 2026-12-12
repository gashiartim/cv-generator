import type { CV, IdFactory, TemplateId } from '~/cv'
import { createExampleCV } from '~/examples/example-cv'

/** True when the text has a character that is not white space. */
function hasText(value: unknown): boolean {
  if (typeof value === 'string') return value.trim() !== ''
  if (Array.isArray(value)) return value.some(hasText)
  if (typeof value === 'object' && value !== null) {
    // Ids are not content.
    return Object.entries(value).some(([key, child]) => key !== 'id' && hasText(child))
  }
  return false
}

/**
 * True when the CV has text of its own: in the contact details or in a section.
 * Generic over the section content, so a new section type needs no change here.
 */
export function hasOwnContent(cv: Pick<CV, 'contactDetails' | 'sections'>): boolean {
  return hasText(cv.contactDetails) || cv.sections.some((section) => hasText(section.content))
}

function exampleIds(): IdFactory {
  let next = 0
  return () => `example-${++next}`
}

/** The example CV, for the thumbnails of an empty CV. */
export function createGalleryExample(now: string): CV {
  return createExampleCV({ now, newId: exampleIds() })
}

/**
 * The CV that the gallery shows: the user's own CV, or the example CV with the
 * user's style options and paper size when the CV has no content yet.
 */
export function gallerySource(cv: CV, example: CV): CV {
  return hasOwnContent(cv) ? cv : { ...example, styleOptions: cv.styleOptions, paperSize: cv.paperSize }
}

/** The source CV in one template. Only the template changes, never the content. */
export function inTemplate(cv: CV, templateId: TemplateId): CV {
  return cv.templateId === templateId ? cv : { ...cv, templateId }
}

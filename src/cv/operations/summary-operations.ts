import type { CV } from '~/cv/model/cv'
import type { RichText } from '~/cv/model/rich-text'
import { updateSectionContent } from '~/cv/operations/section-access'

export function setSummaryText(cv: CV, sectionId: string, text: RichText): CV {
  return updateSectionContent(cv, sectionId, 'summary', (content) => ({ ...content, text }))
}

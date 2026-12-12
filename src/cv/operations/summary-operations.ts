import type { CV } from '~/cv/model/cv'
import type { RichText } from '~/cv/model/rich-text'
import { patch } from '~/cv/operations/patch'
import { updateSectionContent } from '~/cv/operations/section-access'

export function setSummaryText(cv: CV, sectionId: string, text: RichText): CV {
  return updateSectionContent(cv, sectionId, 'summary', (content) => patch(content, { text }))
}

import type { CV } from '~/cv/model/cv'
import { updateSectionContent } from '~/cv/operations/section-access'

/** Selects the CEFR display (true) or the level name display (false) of a Languages section. */
export function setCefrDisplay(cv: CV, sectionId: string, showCefr: boolean): CV {
  return updateSectionContent(cv, sectionId, 'languages', (content) => ({ ...content, showCefr }))
}

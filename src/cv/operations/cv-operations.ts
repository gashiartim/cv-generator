import type { CV } from '~/cv/model/cv'
import type { PaperSize } from '~/cv/model/paper-size'
import type { StyleOptions, TemplateId } from '~/cv/model/style-options'
import { cloneWithNewIds } from '~/cv/operations/clone-with-new-ids'

export function renameCV(cv: CV, name: string): CV {
  return { ...cv, name }
}

export function setTemplate(cv: CV, templateId: TemplateId): CV {
  return { ...cv, templateId }
}

export function updateStyleOptions(cv: CV, patch: Partial<StyleOptions>): CV {
  return { ...cv, styleOptions: { ...cv.styleOptions, ...patch } }
}

export function setPaperSize(cv: CV, paperSize: PaperSize): CV {
  return { ...cv, paperSize }
}

/** Sets updatedAt. The caller that saves a change calls it. */
export function touchCV(cv: CV, now: string): CV {
  return { ...cv, updatedAt: now }
}

export function markBackedUp(cv: CV, now: string): CV {
  return { ...cv, lastBackupAt: now }
}

export type DuplicateCVOptions = {
  now: string
  /** Default: the CV name followed by " (copy)". */
  name?: string
}

/** A full, independent copy: new ids everywhere, new timestamps, no backup. */
export function duplicateCV(cv: CV, { now, name }: DuplicateCVOptions): CV {
  return {
    ...cloneWithNewIds(cv),
    name: name ?? `${cv.name} (copy)`,
    createdAt: now,
    updatedAt: now,
    lastBackupAt: null,
  }
}

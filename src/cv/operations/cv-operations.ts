import type { CV } from '~/cv/model/cv'
import type { IdFactory } from '~/cv/model/id'
import type { PaperSize } from '~/cv/model/paper-size'
import type { StyleOptions, TemplateId } from '~/cv/model/style-options'
import { cloneWithNewIds } from '~/cv/operations/clone-with-new-ids'
import { patch } from '~/cv/operations/patch'

export function renameCV(cv: CV, name: string): CV {
  return patch(cv, { name })
}

export function setTemplate(cv: CV, templateId: TemplateId): CV {
  return patch(cv, { templateId })
}

export function updateStyleOptions(cv: CV, changes: Partial<StyleOptions>): CV {
  const styleOptions = patch(cv.styleOptions, changes)
  return patch(cv, { styleOptions })
}

export function setPaperSize(cv: CV, paperSize: PaperSize): CV {
  return patch(cv, { paperSize })
}

/** Sets updatedAt. The caller that saves a change calls it. */
export function touchCV(cv: CV, now: string): CV {
  return patch(cv, { updatedAt: now })
}

export function markBackedUp(cv: CV, now: string): CV {
  return patch(cv, { lastBackupAt: now })
}

export type DuplicateCVOptions = {
  now: string
  newId: IdFactory
  /** Default: the CV name followed by " (copy)". */
  name?: string
}

/** A full, independent copy: new ids everywhere, new timestamps, no backup. */
export function duplicateCV(cv: CV, { now, newId, name }: DuplicateCVOptions): CV {
  return {
    ...cloneWithNewIds(cv, newId),
    name: name ?? `${cv.name} (copy)`,
    createdAt: now,
    updatedAt: now,
    lastBackupAt: null,
  }
}

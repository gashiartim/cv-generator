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

/**
 * A timestamp after `previous`: `now`, or `previous` + 1 ms when the clock is
 * not later. Each save gives the stored CV a new `updatedAt` with it, so a
 * compare-and-save on `updatedAt` always sees the change.
 */
export function laterTimestamp(now: string, previous: string): string {
  if (now > previous) return now
  const previousMs = Date.parse(previous)
  return Number.isNaN(previousMs) ? now : new Date(previousMs + 1).toISOString()
}

export function markBackedUp(cv: CV, now: string): CV {
  return patch(cv, { lastBackupAt: now })
}

/**
 * The rule for the fields that a writer stores without a new `updatedAt`
 * (today only the backup time): a save never sets them back. Returns `cv`
 * with the later backup time of the two. A repository applies it in its
 * compare-and-save, against the record it replaces.
 */
export function keepLaterBackupTime(cv: CV, stored: CV): CV {
  const storedTime = stored.lastBackupAt
  if (storedTime === null || (cv.lastBackupAt !== null && cv.lastBackupAt >= storedTime)) return cv
  return markBackedUp(cv, storedTime)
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

import { createEmptyContactDetails } from '~/cv/model/contact-details'
import { CURRENT_SCHEMA_VERSION, DEFAULT_CV_NAME, type CV } from '~/cv/model/cv'
import type { IdFactory } from '~/cv/model/id'
import { defaultPaperSize } from '~/cv/model/paper-size'
import { createDefaultStyleOptions, DEFAULT_TEMPLATE_ID } from '~/cv/model/style-options'
import { createSection } from '~/cv/sections/create-section'
import type { SectionType } from '~/cv/sections/registry'

export const DEFAULT_SECTION_TYPES: readonly SectionType[] = ['summary', 'experience', 'education', 'skills']

export type CreateCVOptions = {
  /** ISO 8601 timestamp for createdAt and updatedAt. */
  now: string
  /** The browser locale. It selects the default paper size. */
  locale?: string
  name?: string
  newId: IdFactory
}

/** A blank CV with the default sections. */
export function createCV({ now, locale, name = DEFAULT_CV_NAME, newId }: CreateCVOptions): CV {
  return {
    id: newId(),
    name,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    createdAt: now,
    updatedAt: now,
    lastBackupAt: null,
    templateId: DEFAULT_TEMPLATE_ID,
    styleOptions: createDefaultStyleOptions(),
    paperSize: defaultPaperSize(locale),
    contactDetails: createEmptyContactDetails(),
    sections: DEFAULT_SECTION_TYPES.map((type) => createSection(type, newId)),
  }
}

import type { ContactDetails } from '~/cv/model/contact-details'
import type { PaperSize } from '~/cv/model/paper-size'
import type { StyleOptions, TemplateId } from '~/cv/model/style-options'
import type { Section } from '~/cv/sections/registry'

/**
 * The schema version of the CV shape in this file. Versions 1 and 2 are the
 * old single-CV `localStorage` data. Increase this number together with a new
 * migration step (see `migrations/migrations.ts`).
 */
export const CURRENT_SCHEMA_VERSION = 3

export type CV = {
  id: string
  /** The CV name. It identifies the CV in the CV list and is not in the PDF. */
  name: string
  schemaVersion: number
  /** ISO 8601 timestamps. */
  createdAt: string
  updatedAt: string
  lastBackupAt: string | null
  templateId: TemplateId
  styleOptions: StyleOptions
  paperSize: PaperSize
  contactDetails: ContactDetails
  /** Ordered. The order here is the order in the PDF. */
  sections: Section[]
}

export const DEFAULT_CV_NAME = 'My CV'

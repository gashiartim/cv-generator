import type { Bullet } from '~/cv/model/bullet'
import type { CVDate, EndDate } from '~/cv/model/cv-date'
import { createId } from '~/cv/model/id'
import type { RichText } from '~/cv/model/rich-text'
import { isRecord, readId, readString } from '~/cv/read/guards'
import { readBullets, readDate, readEndDate, readRichText } from '~/cv/read/read-parts'
import { defineEntryListSection } from '~/cv/sections/section-definition'

/**
 * An entry of a custom section. The date is optional: set only startDate for
 * one date, or both dates for a date range.
 */
export type CustomEntry = {
  id: string
  title: string
  subtitle: string
  startDate: CVDate | null
  endDate: EndDate | null
  paragraph: RichText
  bullets: Bullet[]
}

export const customSection = defineEntryListSection({
  type: 'custom',
  defaultTitle: 'Custom section',
  createEntry: (): CustomEntry => ({
    id: createId(),
    title: '',
    subtitle: '',
    startDate: null,
    endDate: null,
    paragraph: [],
    bullets: [],
  }),
  readEntry: (raw): CustomEntry | null =>
    isRecord(raw)
      ? {
          id: readId(raw.id),
          title: readString(raw.title),
          subtitle: readString(raw.subtitle),
          startDate: readDate(raw.startDate),
          endDate: readEndDate(raw.endDate),
          paragraph: readRichText(raw.paragraph),
          bullets: readBullets(raw.bullets),
        }
      : null,
})

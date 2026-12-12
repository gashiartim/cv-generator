import type { Bullet } from '~/cv/model/bullet'
import type { CVDate, EndDate } from '~/cv/model/cv-date'
import { createId } from '~/cv/model/id'
import type { RichText } from '~/cv/model/rich-text'
import { isRecord, readId, readString } from '~/cv/read/guards'
import { readBullets, readDate, readEndDate, readRichText } from '~/cv/read/read-parts'
import { defineEntryListSection } from '~/cv/sections/section-definition'

export type ExperienceEntry = {
  id: string
  role: string
  company: string
  location: string
  startDate: CVDate | null
  endDate: EndDate | null
  paragraph: RichText
  bullets: Bullet[]
}

export const experienceSection = defineEntryListSection({
  type: 'experience',
  defaultTitle: 'Experience',
  createEntry: (): ExperienceEntry => ({
    id: createId(),
    role: '',
    company: '',
    location: '',
    startDate: null,
    endDate: null,
    paragraph: [],
    bullets: [],
  }),
  readEntry: (raw): ExperienceEntry | null =>
    isRecord(raw)
      ? {
          id: readId(raw.id),
          role: readString(raw.role),
          company: readString(raw.company),
          location: readString(raw.location),
          startDate: readDate(raw.startDate),
          endDate: readEndDate(raw.endDate),
          paragraph: readRichText(raw.paragraph),
          bullets: readBullets(raw.bullets),
        }
      : null,
})

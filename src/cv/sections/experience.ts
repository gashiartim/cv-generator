import type { Bullet } from '~/cv/model/bullet'
import type { CVDate, EndDate } from '~/cv/model/cv-date'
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
  createEntry: (newId): ExperienceEntry => ({
    id: newId(),
    role: '',
    company: '',
    location: '',
    startDate: null,
    endDate: null,
    paragraph: [],
    bullets: [],
  }),
  readEntry: (raw, newId): ExperienceEntry | null =>
    isRecord(raw)
      ? {
          id: readId(raw.id, newId),
          role: readString(raw.role),
          company: readString(raw.company),
          location: readString(raw.location),
          startDate: readDate(raw.startDate),
          endDate: readEndDate(raw.endDate),
          paragraph: readRichText(raw.paragraph),
          bullets: readBullets(raw.bullets, newId),
        }
      : null,
})

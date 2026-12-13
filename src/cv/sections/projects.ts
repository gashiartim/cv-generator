import type { Bullet } from '~/cv/model/bullet'
import type { CVDate, EndDate } from '~/cv/model/cv-date'
import type { RichText } from '~/cv/model/rich-text'
import { isRecord, readId, readString } from '~/cv/read/guards'
import { readBullets, readDate, readEndDate, readLinkUrl, readRichText } from '~/cv/read/read-parts'
import { defineEntryListSection } from '~/cv/sections/section-definition'

export type ProjectEntry = {
  id: string
  name: string
  role: string
  url: string
  startDate: CVDate | null
  endDate: EndDate | null
  paragraph: RichText
  bullets: Bullet[]
}

export const projectsSection = defineEntryListSection({
  type: 'projects',
  defaultTitle: 'Projects',
  createEntry: (newId): ProjectEntry => ({
    id: newId(),
    name: '',
    role: '',
    url: '',
    startDate: null,
    endDate: null,
    paragraph: [],
    bullets: [],
  }),
  readEntry: (raw, newId): ProjectEntry | null =>
    isRecord(raw)
      ? {
          id: readId(raw.id, newId),
          name: readString(raw.name),
          role: readString(raw.role),
          url: readLinkUrl(raw.url),
          startDate: readDate(raw.startDate),
          endDate: readEndDate(raw.endDate),
          paragraph: readRichText(raw.paragraph),
          bullets: readBullets(raw.bullets, newId),
        }
      : null,
})

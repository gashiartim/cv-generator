import type { Bullet } from '~/cv/model/bullet'
import type { CVDate, EndDate } from '~/cv/model/cv-date'
import { createId } from '~/cv/model/id'
import type { RichText } from '~/cv/model/rich-text'
import { isRecord, readId, readString } from '~/cv/read/guards'
import { readBullets, readDate, readEndDate, readRichText } from '~/cv/read/read-parts'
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
  createEntry: (): ProjectEntry => ({
    id: createId(),
    name: '',
    role: '',
    url: '',
    startDate: null,
    endDate: null,
    paragraph: [],
    bullets: [],
  }),
  readEntry: (raw): ProjectEntry | null =>
    isRecord(raw)
      ? {
          id: readId(raw.id),
          name: readString(raw.name),
          role: readString(raw.role),
          url: readString(raw.url),
          startDate: readDate(raw.startDate),
          endDate: readEndDate(raw.endDate),
          paragraph: readRichText(raw.paragraph),
          bullets: readBullets(raw.bullets),
        }
      : null,
})

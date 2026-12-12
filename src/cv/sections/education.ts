import type { Bullet } from '~/cv/model/bullet'
import type { CVDate, EndDate } from '~/cv/model/cv-date'
import { createId } from '~/cv/model/id'
import type { RichText } from '~/cv/model/rich-text'
import { isRecord, readId, readString } from '~/cv/read/guards'
import { readBullets, readDate, readEndDate, readRichText } from '~/cv/read/read-parts'
import { defineEntryListSection } from '~/cv/sections/section-definition'

export type EducationEntry = {
  id: string
  degree: string
  field: string
  school: string
  location: string
  startDate: CVDate | null
  endDate: EndDate | null
  /** For example a GPA or a final mark. */
  grade: string
  paragraph: RichText
  bullets: Bullet[]
}

export const educationSection = defineEntryListSection({
  type: 'education',
  defaultTitle: 'Education',
  createEntry: (): EducationEntry => ({
    id: createId(),
    degree: '',
    field: '',
    school: '',
    location: '',
    startDate: null,
    endDate: null,
    grade: '',
    paragraph: [],
    bullets: [],
  }),
  readEntry: (raw): EducationEntry | null =>
    isRecord(raw)
      ? {
          id: readId(raw.id),
          degree: readString(raw.degree),
          field: readString(raw.field),
          school: readString(raw.school),
          location: readString(raw.location),
          startDate: readDate(raw.startDate),
          endDate: readEndDate(raw.endDate),
          grade: readString(raw.grade),
          paragraph: readRichText(raw.paragraph),
          bullets: readBullets(raw.bullets),
        }
      : null,
})

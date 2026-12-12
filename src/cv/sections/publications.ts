import type { CVDate } from '~/cv/model/cv-date'
import { createId } from '~/cv/model/id'
import { isRecord, readId, readString } from '~/cv/read/guards'
import { readDate } from '~/cv/read/read-parts'
import { defineEntryListSection } from '~/cv/sections/section-definition'

export type PublicationEntry = {
  id: string
  title: string
  authors: string
  /** The journal, conference or publisher. */
  venue: string
  date: CVDate | null
  doi: string
  url: string
}

export const publicationsSection = defineEntryListSection({
  type: 'publications',
  defaultTitle: 'Publications',
  createEntry: (): PublicationEntry => ({
    id: createId(),
    title: '',
    authors: '',
    venue: '',
    date: null,
    doi: '',
    url: '',
  }),
  readEntry: (raw): PublicationEntry | null =>
    isRecord(raw)
      ? {
          id: readId(raw.id),
          title: readString(raw.title),
          authors: readString(raw.authors),
          venue: readString(raw.venue),
          date: readDate(raw.date),
          doi: readString(raw.doi),
          url: readString(raw.url),
        }
      : null,
})

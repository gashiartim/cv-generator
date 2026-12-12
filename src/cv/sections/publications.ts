import type { CVDate } from '~/cv/model/cv-date'
import { isRecord, readId, readString } from '~/cv/read/guards'
import { readDate, readLinkUrl } from '~/cv/read/read-parts'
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
  createEntry: (newId): PublicationEntry => ({
    id: newId(),
    title: '',
    authors: '',
    venue: '',
    date: null,
    doi: '',
    url: '',
  }),
  readEntry: (raw, newId): PublicationEntry | null =>
    isRecord(raw)
      ? {
          id: readId(raw.id, newId),
          title: readString(raw.title),
          authors: readString(raw.authors),
          venue: readString(raw.venue),
          date: readDate(raw.date),
          doi: readString(raw.doi),
          url: readLinkUrl(raw.url),
        }
      : null,
})

import type { CVDate } from '~/cv/model/cv-date'
import { isRecord, readId, readString } from '~/cv/read/guards'
import { readDate, readLinkUrl } from '~/cv/read/read-parts'
import { defineEntryListSection } from '~/cv/sections/section-definition'

export type CertificationEntry = {
  id: string
  name: string
  issuer: string
  date: CVDate | null
  credentialId: string
  url: string
}

export const certificationsSection = defineEntryListSection({
  type: 'certifications',
  defaultTitle: 'Certifications',
  createEntry: (newId): CertificationEntry => ({
    id: newId(),
    name: '',
    issuer: '',
    date: null,
    credentialId: '',
    url: '',
  }),
  readEntry: (raw, newId): CertificationEntry | null =>
    isRecord(raw)
      ? {
          id: readId(raw.id, newId),
          name: readString(raw.name),
          issuer: readString(raw.issuer),
          date: readDate(raw.date),
          credentialId: readString(raw.credentialId),
          url: readLinkUrl(raw.url),
        }
      : null,
})

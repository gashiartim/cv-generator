import type { EntryOf } from '~/cv'
import { formatDate } from '~/render/format/dates'
import { displayUrl, linkHref } from '~/render/format/links'
import { filledEntries, hasText } from '~/render/sections/content-checks'
import type { SectionBodyProps, SectionRenderer } from '~/render/sections/section-renderer'

type CertificationEntry = EntryOf<'certifications'>

const isFilled = (entry: CertificationEntry) => hasText(entry.name, entry.issuer)

function CertificationsBody({
  content,
  parts: { Entry, EntryHeader, Detail },
}: SectionBodyProps<'certifications', 'Entry' | 'EntryHeader' | 'Detail'>) {
  return filledEntries(content.entries, isFilled).map((entry) => (
    <Entry key={entry.id}>
      <EntryHeader
        title={entry.name}
        subtitle={entry.issuer}
        date={entry.date ? formatDate(entry.date) : undefined}
        link={hasText(entry.url) ? { href: linkHref(entry.url), text: displayUrl(entry.url) } : undefined}
      />
      {hasText(entry.credentialId) ? <Detail>Credential ID: {entry.credentialId.trim()}</Detail> : null}
    </Entry>
  ))
}

export const certificationsRenderer: SectionRenderer<'certifications'> = {
  hasContent: (content) => content.entries.some(isFilled),
  Body: CertificationsBody,
}

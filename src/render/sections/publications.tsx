import { Fragment } from 'react'
import type { EntryOf } from '~/cv'
import { formatDate } from '~/render/format/dates'
import { displayUrl, doiHref, linkHref } from '~/render/format/links'
import { filledEntries, hasText } from '~/render/sections/content-checks'
import type { SectionBodyProps, SectionRenderer } from '~/render/sections/section-renderer'
import type { EntryLink } from '~/render/template'

type PublicationEntry = EntryOf<'publications'>

const isFilled = (entry: PublicationEntry) => hasText(entry.title, entry.venue, entry.authors)

/** The DOI when there is one, else the URL. */
function publicationLink(entry: PublicationEntry): EntryLink | undefined {
  if (hasText(entry.doi)) return { href: doiHref(entry.doi), text: `DOI: ${entry.doi.trim()}` }
  if (hasText(entry.url)) return { href: linkHref(entry.url), text: displayUrl(entry.url) }
  return undefined
}

function PublicationsBody({
  content,
  parts: { EntryHeader, Detail },
}: SectionBodyProps<'publications', 'EntryHeader' | 'Detail'>) {
  return filledEntries(content.entries, isFilled).map((entry) => (
    <Fragment key={entry.id}>
      <EntryHeader
        title={entry.title}
        subtitle={entry.venue}
        date={entry.date ? formatDate(entry.date) : undefined}
        link={publicationLink(entry)}
      />
      {hasText(entry.authors) ? <Detail>{entry.authors.trim()}</Detail> : null}
    </Fragment>
  ))
}

export const publicationsRenderer: SectionRenderer<'publications'> = {
  hasContent: (content) => content.entries.some(isFilled),
  Body: PublicationsBody,
}

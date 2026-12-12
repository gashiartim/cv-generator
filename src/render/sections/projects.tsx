import { Fragment } from 'react'
import type { EntryOf } from '~/cv'
import { formatDateRange } from '~/render/format/dates'
import { displayUrl, linkHref } from '~/render/format/links'
import { filledEntries, hasEntryText, hasText } from '~/render/sections/content-checks'
import { EntryText } from '~/render/sections/entry-text'
import type { SectionBodyProps, SectionRenderer } from '~/render/sections/section-renderer'

type ProjectEntry = EntryOf<'projects'>

const isFilled = (entry: ProjectEntry) => hasText(entry.name, entry.role, entry.url) || hasEntryText(entry)

function ProjectsBody({
  content,
  parts,
}: SectionBodyProps<'projects', 'EntryHeader' | 'Paragraph' | 'BulletList'>) {
  const { EntryHeader } = parts
  return filledEntries(content.entries, isFilled).map((entry) => (
    <Fragment key={entry.id}>
      <EntryHeader
        title={entry.name}
        subtitle={entry.role}
        date={formatDateRange(entry.startDate, entry.endDate)}
        link={hasText(entry.url) ? { href: linkHref(entry.url), text: displayUrl(entry.url) } : undefined}
      />
      <EntryText entry={entry} parts={parts} />
    </Fragment>
  ))
}

export const projectsRenderer: SectionRenderer<'projects'> = {
  hasContent: (content) => content.entries.some(isFilled),
  Body: ProjectsBody,
}

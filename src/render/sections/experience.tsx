import { Fragment } from 'react'
import type { EntryOf } from '~/cv'
import { formatDateRange } from '~/render/format/dates'
import { filledEntries, hasEntryText, hasText } from '~/render/sections/content-checks'
import { EntryText } from '~/render/sections/entry-text'
import type { SectionBodyProps, SectionRenderer } from '~/render/sections/section-renderer'

type ExperienceEntry = EntryOf<'experience'>

const isFilled = (entry: ExperienceEntry) => hasText(entry.role, entry.company) || hasEntryText(entry)

function ExperienceBody({
  content,
  parts,
}: SectionBodyProps<'experience', 'EntryHeader' | 'Paragraph' | 'BulletList'>) {
  const { EntryHeader } = parts
  return filledEntries(content.entries, isFilled).map((entry) => (
    <Fragment key={entry.id}>
      <EntryHeader
        title={entry.role}
        subtitle={entry.company}
        date={formatDateRange(entry.startDate, entry.endDate)}
        location={entry.location}
      />
      <EntryText entry={entry} parts={parts} />
    </Fragment>
  ))
}

export const experienceRenderer: SectionRenderer<'experience'> = {
  hasContent: (content) => content.entries.some(isFilled),
  Body: ExperienceBody,
}

import { Fragment } from 'react'
import type { EntryOf } from '~/cv'
import { formatDateRange } from '~/render/format/dates'
import { filledEntries, hasEntryText, hasText } from '~/render/sections/content-checks'
import { EntryText } from '~/render/sections/entry-text'
import type { SectionBodyProps, SectionRenderer } from '~/render/sections/section-renderer'

type EducationEntry = EntryOf<'education'>

const isFilled = (entry: EducationEntry) =>
  hasText(entry.degree, entry.field, entry.school, entry.grade) || hasEntryText(entry)

/** "BSc, Computer Science" */
function degreeText(entry: EducationEntry): string {
  return [entry.degree, entry.field]
    .map((part) => part.trim())
    .filter((part) => part !== '')
    .join(', ')
}

function EducationBody({
  content,
  parts,
}: SectionBodyProps<'education', 'EntryHeader' | 'Detail' | 'Paragraph' | 'BulletList'>) {
  const { EntryHeader, Detail } = parts
  return filledEntries(content.entries, isFilled).map((entry) => (
    <Fragment key={entry.id}>
      <EntryHeader
        title={degreeText(entry)}
        subtitle={entry.school}
        date={formatDateRange(entry.startDate, entry.endDate)}
        location={entry.location}
      />
      {hasText(entry.grade) ? <Detail>{entry.grade}</Detail> : null}
      <EntryText entry={entry} parts={parts} />
    </Fragment>
  ))
}

export const educationRenderer: SectionRenderer<'education'> = {
  hasContent: (content) => content.entries.some(isFilled),
  Body: EducationBody,
}

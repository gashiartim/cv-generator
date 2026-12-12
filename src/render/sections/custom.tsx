import type { EntryOf } from '~/cv'
import { formatDateRange } from '~/render/format/dates'
import { filledEntries, hasEntryText, hasText } from '~/render/sections/content-checks'
import { EntryText } from '~/render/sections/entry-text'
import type { SectionBodyProps, SectionRenderer } from '~/render/sections/section-renderer'

type CustomEntry = EntryOf<'custom'>

const isFilled = (entry: CustomEntry) => hasText(entry.title, entry.subtitle) || hasEntryText(entry)

function CustomBody({
  content,
  parts,
}: SectionBodyProps<'custom', 'Entry' | 'EntryHeader' | 'Paragraph' | 'BulletList'>) {
  const { Entry, EntryHeader } = parts
  return filledEntries(content.entries, isFilled).map((entry) => (
    <Entry key={entry.id}>
      <EntryHeader
        title={entry.title}
        subtitle={entry.subtitle}
        date={formatDateRange(entry.startDate, entry.endDate)}
      />
      <EntryText entry={entry} parts={parts} />
    </Entry>
  ))
}

export const customRenderer: SectionRenderer<'custom'> = {
  hasContent: (content) => content.entries.some(isFilled),
  Body: CustomBody,
}

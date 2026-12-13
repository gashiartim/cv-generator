import { memo } from 'react'
import type { EntryOf } from '~/cv'
import { useEntryUpdate } from '~/editor/actions/entry-actions'
import { MonthYearField } from '~/editor/fields/MonthYearField'
import { TextField } from '~/editor/fields/TextField'
import { defineSectionEditor, type SectionEditorProps } from '~/editor/sections/section-editor'
import { EntryList } from '~/editor/sections/shared/EntryList'
import { entryTitleFrom } from '~/editor/sections/shared/entry-title'
import { formatDateRange } from '~/render'

type PublicationEntry = EntryOf<'publications'>

const PublicationEntryFields = memo(function PublicationEntryFields({
  sectionId,
  entry,
}: {
  sectionId: string
  entry: PublicationEntry
}) {
  const update = useEntryUpdate(sectionId, 'publications')
  const change = (changes: Parameters<typeof update>[1]) => update(entry.id, changes)
  return (
    <>
      <TextField label="Title" value={entry.title} onChange={(title) => change({ title })} />
      <TextField
        label="Authors"
        value={entry.authors}
        onChange={(authors) => change({ authors })}
        placeholder="Jane Doe, John Smith"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Journal, conference or publisher"
          value={entry.venue}
          onChange={(venue) => change({ venue })}
        />
        <MonthYearField label="Date" value={entry.date} onChange={(date) => change({ date })} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="DOI (optional)"
          value={entry.doi}
          onChange={(doi) => change({ doi })}
          autoComplete="off"
          placeholder="10.1000/xyz123"
        />
        <TextField
          label="Link (optional)"
          type="url"
          value={entry.url}
          onChange={(url) => change({ url })}
          autoComplete="off"
          description="The PDF links the DOI when you enter one, and this link when you do not."
        />
      </div>
    </>
  )
})

function PublicationsEditor({ section }: SectionEditorProps<'publications'>) {
  return (
    <EntryList
      sectionId={section.id}
      entries={section.content.entries}
      addLabel="Add publication"
      noun="publication"
      emptyText="No publications yet. Add a paper, article or book."
      entryTitle={(entry, index) => entryTitleFrom(index, 'title', entry.title)}
      entrySubtitle={(entry) => formatDateRange(entry.date, null)}
      renderEntry={(entry) => <PublicationEntryFields sectionId={section.id} entry={entry} />}
    />
  )
}

export const publicationsEditor = defineSectionEditor('publications', PublicationsEditor)

import { memo } from 'react'
import type { EntryOf } from '~/cv'
import { useEntryUpdate } from '~/editor/actions/entry-actions'
import { DateRangeField } from '~/editor/fields/DateRangeField'
import { TextField } from '~/editor/fields/TextField'
import { defineSectionEditor, type SectionEditorProps } from '~/editor/sections/section-editor'
import { EntryList } from '~/editor/sections/shared/EntryList'
import { entryTitleFrom } from '~/editor/sections/shared/entry-title'
import { EntryTextFields } from '~/editor/sections/shared/EntryTextFields'
import { formatDateRange } from '~/render'

type EducationEntry = EntryOf<'education'>

const EducationEntryFields = memo(function EducationEntryFields({
  sectionId,
  entry,
}: {
  sectionId: string
  entry: EducationEntry
}) {
  const update = useEntryUpdate(sectionId, 'education')
  const change = (changes: Parameters<typeof update>[1]) => update(entry.id, changes)
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Degree" value={entry.degree} onChange={(degree) => change({ degree })} placeholder="BSc, MA, Diploma" />
        <TextField label="Field of study" value={entry.field} onChange={(field) => change({ field })} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="School" value={entry.school} onChange={(school) => change({ school })} autoComplete="organization" />
        <TextField label="Location" value={entry.location} onChange={(location) => change({ location })} placeholder="City, country" />
      </div>
      <DateRangeField
        startDate={entry.startDate}
        endDate={entry.endDate}
        onStartDateChange={(startDate) => change({ startDate })}
        onEndDateChange={(endDate) => change({ endDate })}
        presentLabel="I still study here"
      />
      <TextField label="Grade (optional)" value={entry.grade} onChange={(grade) => change({ grade })} placeholder="GPA 3.8 or First class" />
      <EntryTextFields
        sectionId={sectionId}
        entry={entry}
        onParagraphChange={(paragraph) => change({ paragraph })}
        placeholder="A short paragraph, for example your thesis, if bullets are not enough."
      />
    </>
  )
})

function EducationEditor({ section }: SectionEditorProps<'education'>) {
  return (
    <EntryList
      sectionId={section.id}
      entries={section.content.entries}
      addLabel="Add education"
      noun="education"
      emptyText="No education yet. Add your highest degree first."
      entryTitle={(entry, index) => entryTitleFrom(index, 'degree', entry.degree, entry.school)}
      entrySubtitle={(entry) => formatDateRange(entry.startDate, entry.endDate)}
      renderEntry={(entry) => <EducationEntryFields sectionId={section.id} entry={entry} />}
    />
  )
}

export const educationEditor = defineSectionEditor('education', EducationEditor)

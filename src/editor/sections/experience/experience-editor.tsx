import { memo } from 'react'
import type { EntryOf } from '~/cv'
import { useBulletActions, useEntryUpdate } from '~/editor/actions/entry-actions'
import { BulletListEditor } from '~/editor/fields/BulletListEditor'
import { DateRangeField } from '~/editor/fields/DateRangeField'
import { RichTextField } from '~/editor/fields/rich-text/RichTextField'
import { TextField } from '~/editor/fields/TextField'
import { defineSectionEditor, type SectionEditorProps } from '~/editor/sections/section-editor'
import { EntryList } from '~/editor/sections/shared/EntryList'
import { formatDateRange } from '~/render/format/dates'

type ExperienceEntry = EntryOf<'experience'>

function entryTitle(entry: ExperienceEntry, index: number): string {
  const parts = [entry.role.trim(), entry.company.trim()].filter((part) => part !== '')
  return parts.length > 0 ? parts.join(', ') : `Entry ${index + 1} (no role yet)`
}

const ExperienceEntryFields = memo(function ExperienceEntryFields({
  sectionId,
  entry,
}: {
  sectionId: string
  entry: ExperienceEntry
}) {
  const update = useEntryUpdate(sectionId, 'experience')
  const bullets = useBulletActions(sectionId, entry.id)
  const change = (changes: Parameters<typeof update>[1]) => update(entry.id, changes)
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Role" value={entry.role} onChange={(role) => change({ role })} autoComplete="organization-title" />
        <TextField label="Company" value={entry.company} onChange={(company) => change({ company })} autoComplete="organization" />
      </div>
      <TextField label="Location" value={entry.location} onChange={(location) => change({ location })} placeholder="City, country or remote" />
      <DateRangeField
        startDate={entry.startDate}
        endDate={entry.endDate}
        onStartDateChange={(startDate) => change({ startDate })}
        onEndDateChange={(endDate) => change({ endDate })}
        presentLabel="I work here now"
      />
      <RichTextField
        label="Description (optional)"
        multiline
        value={entry.paragraph}
        onChange={(paragraph) => change({ paragraph })}
        placeholder="A short paragraph about the role, if bullets are not enough."
      />
      <BulletListEditor
        bullets={entry.bullets}
        onAdd={bullets.add}
        onChange={bullets.update}
        onRemove={bullets.remove}
        onMove={bullets.move}
      />
    </>
  )
})

function ExperienceEditor({ section }: SectionEditorProps<'experience'>) {
  return (
    <EntryList
      sectionId={section.id}
      entries={section.content.entries}
      addLabel="Add entry"
      emptyText="No entries yet. Add your most recent job first."
      entryTitle={entryTitle}
      entrySubtitle={(entry) => formatDateRange(entry.startDate, entry.endDate)}
      renderEntry={(entry) => <ExperienceEntryFields sectionId={section.id} entry={entry} />}
    />
  )
}

export const experienceEditor = defineSectionEditor('experience', ExperienceEditor)

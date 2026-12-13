import { memo } from 'react'
import type { EntryOf } from '~/cv'
import { useBulletActions, useEntryUpdate } from '~/editor/actions/entry-actions'
import { BulletListEditor } from '~/editor/fields/BulletListEditor'
import { DateRangeField } from '~/editor/fields/DateRangeField'
import { RichTextField } from '~/editor/fields/rich-text/RichTextField'
import { TextField } from '~/editor/fields/TextField'
import { SectionTitleField } from '~/editor/sections/custom/SectionTitleField'
import { defineSectionEditor, type SectionEditorProps } from '~/editor/sections/section-editor'
import { EntryList } from '~/editor/sections/shared/EntryList'
import { formatDateRange } from '~/render'
import { descriptionClass } from '~/ui/styles'

type CustomEntry = EntryOf<'custom'>

function entryTitle(entry: CustomEntry, index: number): string {
  const parts = [entry.title.trim(), entry.subtitle.trim()].filter((part) => part !== '')
  return parts.length > 0 ? parts.join(', ') : `Entry ${index + 1} (no title yet)`
}

const CustomEntryFields = memo(function CustomEntryFields({ sectionId, entry }: { sectionId: string; entry: CustomEntry }) {
  const update = useEntryUpdate(sectionId, 'custom')
  const bullets = useBulletActions(sectionId, entry.id)
  const change = (changes: Parameters<typeof update>[1]) => update(entry.id, changes)
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Title" value={entry.title} onChange={(title) => change({ title })} placeholder="For example: Volunteer mentor" />
        <TextField
          label="Subtitle (optional)"
          value={entry.subtitle}
          onChange={(subtitle) => change({ subtitle })}
          placeholder="For example: Code Club, Berlin"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <DateRangeField
          startLabel="Date or start date (optional)"
          endLabel="End date (optional)"
          startDate={entry.startDate}
          endDate={entry.endDate}
          onStartDateChange={(startDate) => change({ startDate })}
          onEndDateChange={(endDate) => change({ endDate })}
          presentLabel="Still ongoing"
        />
        <p className={descriptionClass}>For one date, for example of an award, fill in only the first date.</p>
      </div>
      <RichTextField
        label="Description (optional)"
        multiline
        value={entry.paragraph}
        onChange={(paragraph) => change({ paragraph })}
        placeholder="A short paragraph, if bullets are not enough."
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

function CustomEditor({ section }: SectionEditorProps<'custom'>) {
  return (
    <div className="flex flex-col gap-4">
      <SectionTitleField sectionId={section.id} title={section.title} />
      <EntryList
        sectionId={section.id}
        entries={section.content.entries}
        addLabel="Add entry"
        emptyText="No entries yet. Add one for each award, course, role or reference."
        entryTitle={entryTitle}
        entrySubtitle={(entry) => formatDateRange(entry.startDate, entry.endDate)}
        renderEntry={(entry) => <CustomEntryFields sectionId={section.id} entry={entry} />}
      />
    </div>
  )
}

export const customEditor = defineSectionEditor('custom', CustomEditor)

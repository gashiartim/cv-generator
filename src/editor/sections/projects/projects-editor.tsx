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

type ProjectEntry = EntryOf<'projects'>

const ProjectEntryFields = memo(function ProjectEntryFields({
  sectionId,
  entry,
}: {
  sectionId: string
  entry: ProjectEntry
}) {
  const update = useEntryUpdate(sectionId, 'projects')
  const change = (changes: Parameters<typeof update>[1]) => update(entry.id, changes)
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Project name" value={entry.name} onChange={(name) => change({ name })} />
        <TextField label="Your role (optional)" value={entry.role} onChange={(role) => change({ role })} />
      </div>
      <TextField
        label="Link (optional)"
        type="url"
        value={entry.url}
        onChange={(url) => change({ url })}
        autoComplete="off"
        placeholder="github.com/you/project"
      />
      <DateRangeField
        startDate={entry.startDate}
        endDate={entry.endDate}
        onStartDateChange={(startDate) => change({ startDate })}
        onEndDateChange={(endDate) => change({ endDate })}
        presentLabel="This project is ongoing"
      />
      <EntryTextFields
        sectionId={sectionId}
        entry={entry}
        onParagraphChange={(paragraph) => change({ paragraph })}
        placeholder="A short paragraph about the project, if bullets are not enough."
      />
    </>
  )
})

function ProjectsEditor({ section }: SectionEditorProps<'projects'>) {
  return (
    <EntryList
      sectionId={section.id}
      entries={section.content.entries}
      addLabel="Add project"
      noun="project"
      emptyText="No projects yet. Add a project that shows your best work."
      entryTitle={(entry, index) => entryTitleFrom(index, 'name', entry.name)}
      entrySubtitle={(entry) => formatDateRange(entry.startDate, entry.endDate)}
      renderEntry={(entry) => <ProjectEntryFields sectionId={section.id} entry={entry} />}
    />
  )
}

export const projectsEditor = defineSectionEditor('projects', ProjectsEditor)

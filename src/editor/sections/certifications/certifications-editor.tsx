import { memo } from 'react'
import type { EntryOf } from '~/cv'
import { useEntryUpdate } from '~/editor/actions/entry-actions'
import { MonthYearField } from '~/editor/fields/MonthYearField'
import { TextField } from '~/editor/fields/TextField'
import { defineSectionEditor, type SectionEditorProps } from '~/editor/sections/section-editor'
import { EntryList } from '~/editor/sections/shared/EntryList'
import { entryTitleFrom } from '~/editor/sections/shared/entry-title'
import { formatDateRange } from '~/render'

type CertificationEntry = EntryOf<'certifications'>

const CertificationEntryFields = memo(function CertificationEntryFields({
  sectionId,
  entry,
}: {
  sectionId: string
  entry: CertificationEntry
}) {
  const update = useEntryUpdate(sectionId, 'certifications')
  const change = (changes: Parameters<typeof update>[1]) => update(entry.id, changes)
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Certification name" value={entry.name} onChange={(name) => change({ name })} />
        <TextField label="Issuer" value={entry.issuer} onChange={(issuer) => change({ issuer })} autoComplete="organization" />
      </div>
      <MonthYearField label="Date" value={entry.date} onChange={(date) => change({ date })} />
      <TextField
        label="Credential ID (optional)"
        value={entry.credentialId}
        onChange={(credentialId) => change({ credentialId })}
        autoComplete="off"
      />
      <TextField
        label="Link (optional)"
        type="url"
        value={entry.url}
        onChange={(url) => change({ url })}
        autoComplete="off"
        placeholder="credly.com/badges/..."
      />
    </>
  )
})

function CertificationsEditor({ section }: SectionEditorProps<'certifications'>) {
  return (
    <EntryList
      sectionId={section.id}
      entries={section.content.entries}
      addLabel="Add certification"
      noun="certification"
      emptyText="No certifications yet. Add a certification that fits the job."
      entryTitle={(entry, index) => entryTitleFrom(index, 'name', entry.name, entry.issuer)}
      entrySubtitle={(entry) => formatDateRange(entry.date, null)}
      renderEntry={(entry) => <CertificationEntryFields sectionId={section.id} entry={entry} />}
    />
  )
}

export const certificationsEditor = defineSectionEditor('certifications', CertificationsEditor)

import { memo } from 'react'
import { LANGUAGE_LEVEL_CEFR, LANGUAGE_LEVEL_LABELS, setCefrDisplay, type EntryOf } from '~/cv'
import { useEntryUpdate } from '~/editor/actions/entry-actions'
import { TextField } from '~/editor/fields/TextField'
import { CefrDisplayField } from '~/editor/sections/languages/CefrDisplayField'
import { LanguageLevelField } from '~/editor/sections/languages/LanguageLevelField'
import { defineSectionEditor, type SectionEditorProps } from '~/editor/sections/section-editor'
import { EntryList } from '~/editor/sections/shared/EntryList'
import { useEditCV } from '~/editor/state/editor-store-context'

type LanguageEntry = EntryOf<'languages'>

function languageTitle(entry: LanguageEntry, index: number): string {
  return entry.name.trim() || `Language ${index + 1} (no name yet)`
}

const LanguageFields = memo(function LanguageFields({ sectionId, entry }: { sectionId: string; entry: LanguageEntry }) {
  const update = useEntryUpdate(sectionId, 'languages')
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField label="Language" value={entry.name} onChange={(name) => update(entry.id, { name })} placeholder="For example: German" />
      <LanguageLevelField value={entry.level} onChange={(level) => update(entry.id, { level })} />
    </div>
  )
})

function LanguagesEditor({ section }: SectionEditorProps<'languages'>) {
  const edit = useEditCV()
  const { showCefr, entries } = section.content
  // The level as the PDF shows it.
  const levelText = (entry: LanguageEntry) => (showCefr ? LANGUAGE_LEVEL_CEFR : LANGUAGE_LEVEL_LABELS)[entry.level]
  return (
    <div className="flex flex-col gap-4">
      <CefrDisplayField checked={showCefr} onChange={(value) => edit((cv) => setCefrDisplay(cv, section.id, value))} />
      <EntryList
        sectionId={section.id}
        entries={entries}
        addLabel="Add language"
        noun="language"
        emptyText="No languages yet. Add your native language first."
        entryTitle={languageTitle}
        entrySubtitle={levelText}
        renderEntry={(entry) => <LanguageFields sectionId={section.id} entry={entry} />}
      />
    </div>
  )
}

export const languagesEditor = defineSectionEditor('languages', LanguagesEditor)

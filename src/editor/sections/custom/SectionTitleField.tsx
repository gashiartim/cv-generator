import { getSectionDefinition, renameSection } from '~/cv'
import { TextField } from '~/editor/fields/TextField'
import { useEditCV } from '~/editor/state/editor-store-context'

const DEFAULT_TITLE = getSectionDefinition('custom')?.defaultTitle ?? 'Custom section'

/** The user-given title of a custom section. An empty title goes back to the default title when the field loses focus. */
export function SectionTitleField({ sectionId, title }: { sectionId: string; title: string }) {
  const edit = useEditCV()
  const rename = (next: string) => void edit((cv) => renameSection(cv, sectionId, next))
  return (
    <div onBlur={() => title.trim() === '' && rename(DEFAULT_TITLE)}>
      <TextField
        label="Section title"
        value={title}
        onChange={rename}
        placeholder="For example: Volunteering, Awards or Courses"
        description="The title of this section in the PDF."
      />
    </div>
  )
}

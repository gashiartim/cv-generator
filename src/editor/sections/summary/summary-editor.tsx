import { setSummaryText, type RichText } from '~/cv'
import { RichTextField } from '~/editor/fields/rich-text/RichTextField'
import { defineSectionEditor, type SectionEditorProps } from '~/editor/sections/section-editor'
import { useEditCV } from '~/editor/state/editor-store-context'

function SummaryEditor({ section }: SectionEditorProps<'summary'>) {
  const edit = useEditCV()
  return (
    <RichTextField
      label="Summary text"
      multiline
      value={section.content.text}
      onChange={(text: RichText) => edit((cv) => setSummaryText(cv, section.id, text))}
      placeholder="Two or three sentences about who you are and what you do best."
    />
  )
}

export const summaryEditor = defineSectionEditor('summary', SummaryEditor)

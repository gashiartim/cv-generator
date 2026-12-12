import { useMemo } from 'react'
import { setPaperSize, setTemplate, updateStyleOptions, type PaperSize, type StyleOptions, type TemplateId } from '~/cv'
import { useEditCV } from '~/editor/state/editor-store-context'

export type DesignActions = {
  /** Changes only the template: the content stays the same. */
  selectTemplate(templateId: TemplateId): void
  updateStyleOptions(changes: Partial<StyleOptions>): void
  setPaperSize(paperSize: PaperSize): void
}

/** The editor actions on the look of the CV. Each change autosaves through the editor store. */
export function useDesignActions(): DesignActions {
  const edit = useEditCV()
  return useMemo(
    () => ({
      selectTemplate: (templateId) => void edit((cv) => setTemplate(cv, templateId)),
      updateStyleOptions: (changes) => void edit((cv) => updateStyleOptions(cv, changes)),
      setPaperSize: (paperSize) => void edit((cv) => setPaperSize(cv, paperSize)),
    }),
    [edit],
  )
}

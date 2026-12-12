import { memo } from 'react'
import type { Section } from '~/cv'
import { findSectionEditor } from '~/editor/sections/registry'
import { sectionPanelActions } from '~/editor/sections/section-panel-actions'
import { SectionWithoutEditor } from '~/editor/sections/SectionWithoutEditor'
import { CollapsiblePanel } from '~/editor/ui/CollapsiblePanel'

type SectionPanelProps = {
  section: Section
  index: number
  count: number
}

function SectionBody({ section }: { section: Section }) {
  const editor = findSectionEditor(section.type)
  if (!editor) return <SectionWithoutEditor section={section} />
  const { Editor } = editor
  return <Editor section={section} />
}

/** One section of the CV in the form: its title, its controls and the editor of its type. */
export const SectionPanel = memo(function SectionPanel({ section, index, count }: SectionPanelProps) {
  const actions = sectionPanelActions.map((Action, position) => (
    <Action key={position} section={section} index={index} count={count} />
  ))
  return (
    <div
      className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <CollapsiblePanel
        title={section.title}
        subtitle={section.visible ? undefined : 'Hidden in the PDF'}
        headingLevel={2}
        actions={actions.length > 0 ? actions : undefined}
      >
        <div className="px-2 pb-2">
          <SectionBody section={section} />
        </div>
      </CollapsiblePanel>
    </div>
  )
})

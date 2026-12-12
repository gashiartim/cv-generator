import { memo } from 'react'
import type { Section } from '~/cv'
import { reorderItemClass } from '~/editor/reorder/ItemControls'
import type { FocusTarget, ReorderableList } from '~/editor/reorder/use-reorderable-list'
import { findSectionEditor } from '~/editor/sections/registry'
import { sectionAnchor } from '~/editor/shell/anchors'
import { sectionPanelActions, type SectionControls } from '~/editor/sections/section-panel-actions'
import { SectionWithoutEditor } from '~/editor/sections/SectionWithoutEditor'
import { CollapsiblePanel } from '~/editor/ui/CollapsiblePanel'

type SectionPanelProps = {
  section: Section
  index: number
  count: number
  itemProps: ReturnType<ReorderableList['itemProps']>
  focusRef: (target: FocusTarget | null) => void
  controls: SectionControls
}

/** The form of the section type. It renders again only when its section changes. */
const SectionBody = memo(function SectionBody({ section }: { section: Section }) {
  const editor = findSectionEditor(section.type)
  if (!editor) return <SectionWithoutEditor section={section} />
  const { Editor } = editor
  return <Editor section={section} />
})

/** One section of the CV in the form: its title, its controls and the editor of its type. */
export function SectionPanel({ section, index, count, itemProps, focusRef, controls }: SectionPanelProps) {
  const actions = sectionPanelActions.map((Action, position) => (
    <Action key={position} section={section} index={index} count={count} controls={controls} />
  ))
  return (
    <div
      {...itemProps}
      id={sectionAnchor(section.id)}
      // The focus target after a section is moved or deleted: its title button.
      ref={(panel) =>
        focusRef(panel && { focus: () => panel.querySelector<HTMLElement>('button[aria-expanded]')?.focus() })
      }
      className={`relative scroll-mt-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${reorderItemClass}`}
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
}

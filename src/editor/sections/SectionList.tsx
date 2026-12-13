import type { RefObject } from 'react'
import { useSectionListActions } from '~/editor/actions/section-actions'
import { useReorderableList } from '~/editor/reorder/use-reorderable-list'
import { SectionPanel } from '~/editor/sections/SectionPanel'
import { useCVSelector } from '~/editor/state/editor-store-context'

/**
 * All sections of the CV, in the CV order, each with the form of its type.
 * The list behaviour (drag, move, delete, focus) is here; the controls that
 * use it are in `section-panel-actions.ts`.
 */
export function SectionList() {
  const sections = useCVSelector((cv) => cv.sections)
  const actions = useSectionListActions()
  const list = useReorderableList({
    items: sections,
    noun: 'Section',
    onRemove: actions.remove,
    onMove: actions.move,
    focusAfterRemove: 'neighbour',
  })
  return (
    // The focus comes here when the last section is deleted.
    <div
      ref={list.listRef as RefObject<HTMLDivElement>}
      tabIndex={-1}
      role="group"
      aria-label="Sections"
      className="flex flex-col gap-4"
    >
      {sections.map((section, index) => (
        <SectionPanel
          key={section.id}
          section={section}
          index={index}
          count={sections.length}
          itemProps={list.itemProps(section.id, index)}
          focusRef={list.focusRef(section.id)}
          controls={{
            handleProps: list.handleProps(section.id),
            moveProps: list.moveProps(section.id, index),
            remove: () => list.remove(section.id),
          }}
        />
      ))}
    </div>
  )
}

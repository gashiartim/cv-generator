import { DragHandle, MoveButtons } from '~/editor/reorder/ItemControls'
import type { SectionPanelActionProps } from '~/editor/sections/section-panel-actions'

/**
 * Reorder the section: a drag handle for a pointer (not on small screens,
 * where touch has no drag and drop) and move up / move down buttons. The
 * focus stays on the moved section's button, and the list announces the move.
 */
export function MoveControl({ section, controls }: SectionPanelActionProps) {
  return (
    <>
      <span className="hidden sm:contents">
        <DragHandle {...controls.handleProps} />
      </span>
      <MoveButtons itemLabel={`section ${section.title}`} {...controls.moveProps} />
    </>
  )
}

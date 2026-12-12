import type { ComponentType } from 'react'
import type { Section } from '~/cv'
import type { DragReorder } from '~/editor/reorder/use-drag-reorder'
import type { MoveProps } from '~/editor/reorder/use-reorderable-list'
import { DeleteControl } from '~/editor/sections/controls/DeleteControl'
import { MoveControl } from '~/editor/sections/controls/MoveControl'
import { RenameControl } from '~/editor/sections/controls/RenameControl'
import { VisibilityControl } from '~/editor/sections/controls/VisibilityControl'

/** The list behaviour for one section (from `useReorderableList` in `SectionList`). */
export type SectionControls = {
  /** Props for a drag handle (`DragHandle`). */
  handleProps: ReturnType<DragReorder['handleProps']>
  /** Props for `MoveButtons`. */
  moveProps: MoveProps
  /** Deletes the section, reports the removal and moves the focus to the next section. */
  remove: () => void
}

export type SectionPanelActionProps = {
  section: Section
  /** The position of the section in the CV, from 0. */
  index: number
  count: number
  controls: SectionControls
}

/**
 * Controls in the header of each section panel, in this order (for example
 * show / hide, move up / down, rename, delete of a section). To add a
 * control, write its component and add it to this list.
 */
export const sectionPanelActions: readonly ComponentType<SectionPanelActionProps>[] = [
  VisibilityControl,
  RenameControl,
  MoveControl,
  DeleteControl,
]

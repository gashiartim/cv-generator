import { DeleteButton } from '~/editor/reorder/ItemControls'
import type { SectionPanelActionProps } from '~/editor/sections/section-panel-actions'

/** Deletes the section. The list reports the removal and moves the focus to the next section. */
export function DeleteControl({ section, controls }: SectionPanelActionProps) {
  return <DeleteButton itemLabel={`section ${section.title}`} onDelete={controls.remove} />
}

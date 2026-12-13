import { DENSITIES, type Density } from '~/cv'
import { ChoiceGroup, type Choice } from '~/editor/design/ChoiceGroup'
import { useDesignActions } from '~/editor/design/use-design-actions'
import { useCVSelector } from '~/editor/state/editor-store-context'

/** The text of each density. A Record, so a new density fails the type check here. */
const DENSITY_TEXT: Record<Density, Omit<Choice<Density>, 'value'>> = {
  compact: { label: 'Compact', description: 'More on each page' },
  normal: { label: 'Normal', description: 'Balanced' },
  relaxed: { label: 'Relaxed', description: 'More space' },
}

const choices = DENSITIES.map((value) => ({ value, ...DENSITY_TEXT[value] }))

/** The density style option: the size of text and space. */
export function DensityPicker() {
  const density = useCVSelector((cv) => cv.styleOptions.density)
  const { updateStyleOptions } = useDesignActions()
  return (
    <ChoiceGroup legend="Density" choices={choices} value={density} onChange={(value) => updateStyleOptions({ density: value })} />
  )
}

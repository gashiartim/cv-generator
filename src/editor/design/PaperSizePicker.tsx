import { PAPER_SIZES, type PaperSize } from '~/cv'
import { ChoiceGroup, type Choice } from '~/editor/design/ChoiceGroup'
import { useDesignActions } from '~/editor/design/use-design-actions'
import { useCVSelector } from '~/editor/state/editor-store-context'

/** The text of each paper size. A Record, so a new paper size fails the type check here. */
const PAPER_TEXT: Record<PaperSize, Omit<Choice<PaperSize>, 'value'>> = {
  a4: { label: 'A4', description: '210 × 297 mm' },
  letter: { label: 'US Letter', description: '8.5 × 11 in' },
}

const choices = PAPER_SIZES.map((value) => ({ value, ...PAPER_TEXT[value] }))

/** The paper size of this CV. A new CV gets the default of the browser language (Letter in the US and Canada). */
export function PaperSizePicker() {
  const paperSize = useCVSelector((cv) => cv.paperSize)
  const actions = useDesignActions()
  return (
    <ChoiceGroup
      legend="Paper size"
      description="Use the size that printers in your country use. A new CV gets the size of your browser language."
      choices={choices}
      value={paperSize}
      onChange={actions.setPaperSize}
    />
  )
}

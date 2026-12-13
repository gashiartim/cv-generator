import { FileText } from 'lucide-react'
import { useNewCVServices } from '~/app/app-services'
import { defaultPaperSize, setPaperSize } from '~/cv'
import { storeNewCV } from '~/cv-list/cv-list-commands'
import type { StartChoiceProps } from '~/cv-list/start/start-choice'
import { createExampleCV } from '~/examples/example-cv'
import { ChoiceButton } from '~/ui/ChoiceButton'

/** Starts from the example CV (content in every section), with the paper size of the user's locale. */
export function ExampleCVChoice({ create, disabled }: StartChoiceProps) {
  const { clock, newId, locale } = useNewCVServices()
  return (
    <ChoiceButton
      Icon={FileText}
      title="Example CV"
      description="A full example in every section. Replace the text with your own."
      disabled={disabled}
      onClick={() => void create((repository) => storeNewCV(repository, setPaperSize(createExampleCV({ now: clock.now(), newId }), defaultPaperSize(locale))))}
    />
  )
}

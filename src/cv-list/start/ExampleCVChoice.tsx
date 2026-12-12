import { FileText } from 'lucide-react'
import { useSessionServices } from '~/app/app-services'
import { defaultPaperSize, setPaperSize } from '~/cv'
import { ChoiceButton } from '~/cv-list/start/ChoiceButton'
import type { StartChoiceProps } from '~/cv-list/start/start-choice'
import { createExampleCV } from '~/examples/example-cv'

/** Starts from the example CV (content in every section), with the paper size of the user's locale. */
export function ExampleCVChoice({ create, disabled }: StartChoiceProps) {
  const { clock, newId, locale } = useSessionServices()
  return (
    <ChoiceButton
      Icon={FileText}
      title="Example CV"
      description="A full example in every section. Replace the text with your own."
      disabled={disabled}
      onClick={() => void create(setPaperSize(createExampleCV({ now: clock.now(), newId }), defaultPaperSize(locale)))}
    />
  )
}

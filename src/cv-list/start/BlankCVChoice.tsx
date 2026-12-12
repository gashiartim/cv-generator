import { File } from 'lucide-react'
import { useSessionServices } from '~/app/app-services'
import { createCV } from '~/cv'
import { ChoiceButton } from '~/cv-list/start/ChoiceButton'
import type { StartChoiceProps } from '~/cv-list/start/start-choice'

/** Starts a blank CV with the default sections. */
export function BlankCVChoice({ create, disabled }: StartChoiceProps) {
  const { clock, newId, locale } = useSessionServices()
  return (
    <ChoiceButton
      Icon={File}
      title="Blank CV"
      description="Empty default sections. Write your CV from the start."
      disabled={disabled}
      onClick={() => void create(createCV({ now: clock.now(), locale, newId }))}
    />
  )
}

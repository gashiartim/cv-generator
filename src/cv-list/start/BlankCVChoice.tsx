import { File } from 'lucide-react'
import { useNewCVServices } from '~/app/app-services'
import { createCV } from '~/cv'
import { storeNewCV } from '~/cv-list/cv-list-commands'
import type { StartChoiceProps } from '~/cv-list/start/start-choice'
import { ChoiceButton } from '~/ui/ChoiceButton'

/** Starts a blank CV with the default sections. */
export function BlankCVChoice({ create, disabled }: StartChoiceProps) {
  const { clock, newId, locale } = useNewCVServices()
  return (
    <ChoiceButton
      Icon={File}
      title="Blank CV"
      description="Empty default sections. Write your CV from the start."
      disabled={disabled}
      onClick={() => void create((repository) => storeNewCV(repository, createCV({ now: clock.now(), locale, newId })))}
    />
  )
}

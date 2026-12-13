import { ArrowLeft } from 'lucide-react'
import type { ScreenLinkComponent } from '~/cv-list/links'
import { useCVList } from '~/cv-list/use-cv-list'
import type { StartChoice } from '~/cv-list/start/start-choice'
import { startChoices } from '~/cv-list/start/start-choices'
import { useCreateCV } from '~/cv-list/start/use-create-cv'
import { secondaryButtonClass } from '~/ui/styles'

type StartScreenProps = {
  /** Called with the id of the new, stored CV (open it in the editor). */
  onCreated: (cvId: string) => void
  /** A link back to the CV list. It shows only when the user has CVs. */
  CVListLink: ScreenLinkComponent
  /** The choices of features (for example a Backup file), after the built-in ones. */
  moreChoices?: readonly StartChoice[]
}

const NO_CHOICES: readonly StartChoice[] = []

/** The start of a new CV: the user selects how to start (blank CV, example CV, the choices of features). */
export function StartScreen({ onCreated, CVListLink, moreChoices = NO_CHOICES }: StartScreenProps) {
  const { create, busy, failed } = useCreateCV(onCreated)
  const list = useCVList()
  const hasCVs = list.state.status === 'ready' && list.state.cvs.length > 0

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
      {hasCVs ? (
        <CVListLink className={`${secondaryButtonClass} self-start`}>
          <ArrowLeft aria-hidden className="size-4" />
          Your CVs
        </CVListLink>
      ) : null}
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Start a new CV</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Select how to start. You can change everything later. The CV stays in this browser.
        </p>
      </header>
      {failed ? (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          The CV could not be made. Try again.
        </p>
      ) : null}
      <ul className="grid gap-4 sm:grid-cols-2" aria-busy={busy}>
        {[...startChoices, ...moreChoices].map((Choice, index) => (
          <li key={index}>
            <Choice create={create} disabled={busy} />
          </li>
        ))}
      </ul>
    </main>
  )
}

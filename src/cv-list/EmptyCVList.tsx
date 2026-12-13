import { FilePlus2 } from 'lucide-react'
import type { ScreenLinkComponent } from '~/cv-list/links'
import { primaryButtonClass } from '~/ui/styles'

/** The element that gets the focus when the last CV is deleted. */
export const emptyListActionSelector = '[data-empty-list-action] a'

/** The CV list with no CV: one clear action, to the start screen. */
export function EmptyCVList({ NewCVLink }: { NewCVLink: ScreenLinkComponent }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-field px-6 py-16 text-center">
      <FilePlus2 aria-hidden className="size-10 text-ink-soft" />
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-2xl font-bold text-ink">No CVs yet</h2>
        <p className="max-w-sm text-[0.9375rem] text-ink-soft">
          Start from a blank CV or from an example. Your CVs stay in this browser.
        </p>
      </div>
      <span data-empty-list-action="">
        <NewCVLink className={primaryButtonClass}>Create a CV</NewCVLink>
      </span>
    </div>
  )
}

import { FilePlus2 } from 'lucide-react'
import type { ScreenLinkComponent } from '~/cv-list/links'
import { primaryButtonClass } from '~/ui/styles'

/** The element that gets the focus when the last CV is deleted. */
export const emptyListActionSelector = '[data-empty-list-action] a'

/** The CV list with no CV: one clear action, to the start screen. */
export function EmptyCVList({ NewCVLink }: { NewCVLink: ScreenLinkComponent }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-300 px-6 py-16 text-center dark:border-slate-700">
      <FilePlus2 aria-hidden className="size-10 text-slate-500 dark:text-slate-400" />
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">No CVs yet</h2>
        <p className="max-w-sm text-sm text-slate-600 dark:text-slate-300">
          Start from a blank CV or from an example. Your CVs stay in this browser.
        </p>
      </div>
      <span data-empty-list-action="">
        <NewCVLink className={primaryButtonClass}>Create a CV</NewCVLink>
      </span>
    </div>
  )
}

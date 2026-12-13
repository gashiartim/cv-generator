import { Plus } from 'lucide-react'
import type { ScreenLinkComponent } from '~/cv-list/links'
import { focusRing } from '~/ui/styles'

/** The first tile of the CV list: the one primary action, a link to the start screen. */
export function NewCVTile({ NewCVLink }: { NewCVLink: ScreenLinkComponent }) {
  return (
    <NewCVLink
      className={`group flex h-full min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-field p-6 text-ink hover:border-accent hover:bg-surface ${focusRing}`}
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-accent text-accent-ink transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none">
        <Plus aria-hidden className="size-6" />
      </span>
      <span className="font-display text-xl font-bold">New CV</span>
    </NewCVLink>
  )
}

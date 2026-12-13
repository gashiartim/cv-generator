import { HintItem } from '~/editor/hints/HintItem'
import { useHints } from '~/editor/hints/use-hints'
import { CollapsiblePanel } from '~/editor/ui/CollapsiblePanel'
import { descriptionClass } from '~/ui/styles'

function countText(count: number): string {
  if (count === 0) return 'No hints'
  return count === 1 ? '1 hint' : `${count} hints`
}

/**
 * The hints for the CV. They never block editing or the download, and there
 * is no score. The count is in the panel title, so it shows when the panel is
 * closed. The list is not a live region: a change while the user types is
 * not announced.
 */
export function HintsPanel() {
  const hints = useHints()
  return (
    <div className="scroll-mt-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <CollapsiblePanel title="Hints" subtitle={countText(hints.length)} headingLevel={2}>
        <div className="px-2 pb-2">
          {hints.length === 0 ? (
            <p className={descriptionClass}>No hints. Your CV looks good.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {hints.map((hint) => (
                <HintItem key={hint.id} hint={hint} />
              ))}
            </ul>
          )}
        </div>
      </CollapsiblePanel>
    </div>
  )
}

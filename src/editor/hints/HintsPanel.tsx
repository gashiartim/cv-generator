import { HintItem } from '~/editor/hints/HintItem'
import { useHints } from '~/editor/hints/use-hints'
import { descriptionClass } from '~/ui/styles'

/**
 * The hints for the CV (the content of the Hints tab). They never block
 * editing or the download, and there is no score. The count is in the tab
 * (`HintCount`). The list is not a live region: a change while the user
 * types is not announced.
 */
export function HintsPanel() {
  const hints = useHints()
  return (
    <div className="flex flex-col gap-4">
      <h2 className="sr-only">Hints</h2>
      <p className={descriptionClass}>Hints show weak points. They never block editing or the download.</p>
      {hints.length === 0 ? (
        <p className="text-sm text-ink">No hints. Your CV looks good.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {hints.map((hint) => (
            <HintItem key={hint.id} hint={hint} />
          ))}
        </ul>
      )}
    </div>
  )
}

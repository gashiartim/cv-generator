import { ArrowRight } from 'lucide-react'
import { useId } from 'react'
import { targetAnchors } from '~/editor/hints/hint-anchors'
import { focusFirstAnchor } from '~/editor/hints/reveal-and-focus'
import type { Hint } from '~/hints'
import { focusRing } from '~/ui/styles'

/**
 * One hint: its message, and a button that moves the focus to the place it
 * is about. A hint about the whole CV has no place and no button.
 */
export function HintItem({ hint }: { hint: Hint }) {
  const messageId = useId()
  const anchors = targetAnchors(hint.target)
  const label = hint.target.scope === 'document' ? null : hint.target.label
  return (
    <li className="flex flex-col items-start gap-1.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-700 dark:bg-slate-900/40">
      <p id={messageId} className="text-sm text-slate-800 dark:text-slate-200">
        {hint.message}
      </p>
      {label && anchors.length > 0 ? (
        <button
          type="button"
          aria-describedby={messageId}
          onClick={(event) => focusFirstAnchor(event.currentTarget.ownerDocument, anchors)}
          className={`inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-slate-800 ${focusRing}`}
        >
          <span className="[overflow-wrap:anywhere]">Go to {label}</span>
          <ArrowRight aria-hidden className="size-4 shrink-0" />
        </button>
      ) : null}
    </li>
  )
}

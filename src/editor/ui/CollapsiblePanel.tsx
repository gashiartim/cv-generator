import { ChevronDown } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { focusRing } from '~/ui/styles'

type CollapsiblePanelProps = {
  title: string
  /** Short text next to the title, for example the dates of an entry. */
  subtitle?: string
  /** 2 for a section, 3 for an entry in a section. */
  headingLevel: 2 | 3
  defaultOpen?: boolean
  /** Buttons next to the title (for example move and delete). */
  actions?: ReactNode
  className?: string
  children: ReactNode
}

/**
 * A titled part of the form that the user can open and close. The heading
 * holds a button with aria-expanded (the disclosure pattern). The closed
 * content stays in the page (hidden), so nothing is lost and nothing jumps.
 */
export function CollapsiblePanel({
  title,
  subtitle,
  headingLevel,
  defaultOpen = true,
  actions,
  className = '',
  children,
}: CollapsiblePanelProps) {
  const contentId = useId()
  const [open, setOpen] = useState(defaultOpen)
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const titleClass =
    headingLevel === 2
      ? 'text-base font-semibold text-slate-900 dark:text-white'
      : 'text-sm font-semibold text-slate-900 dark:text-white'

  return (
    <div className={className}>
      {/* On a narrow screen the actions go to their own line, so the title is never cut (WCAG 1.4.10). */}
      <div className="flex flex-wrap items-center gap-1">
        <Heading className="min-w-0 flex-1 basis-40">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={contentId}
            onClick={() => setOpen((value) => !value)}
            className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 ${focusRing}`}
          >
            <ChevronDown
              aria-hidden
              className={`size-4 shrink-0 text-slate-600 transition-transform motion-reduce:transition-none dark:text-slate-300 ${open ? '' : '-rotate-90'}`}
            />
            <span className="flex min-w-0 flex-col">
              <span className={`[overflow-wrap:anywhere] ${titleClass}`}>{title}</span>
              {subtitle ? (
                <span className="text-xs font-normal [overflow-wrap:anywhere] text-slate-600 dark:text-slate-400">
                  {subtitle}
                </span>
              ) : null}
            </span>
          </button>
        </Heading>
        {actions ? <div className="ml-auto flex shrink-0 items-center gap-0.5">{actions}</div> : null}
      </div>
      <div id={contentId} hidden={!open} className="pt-3">
        {children}
      </div>
    </div>
  )
}

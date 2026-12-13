import { useId } from 'react'
import { outlineItems } from '~/editor/outline/outline-items'
import { revealAndFocusPart } from '~/editor/shell/reveal-and-focus'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { focusRing } from '~/ui/styles'

/**
 * The Outline (GLOSSARY.md): a short list of the Contact details and the
 * Sections, at the top of the Content. An item opens its part of the form,
 * scrolls it to the top and focuses its title. It does not reorder: each
 * Section has its own move buttons.
 */
export function Outline() {
  const sections = useCVSelector((cv) => cv.sections)
  const headingId = useId()
  return (
    <nav aria-labelledby={headingId}>
      <h2 id={headingId} className="px-2 text-sm font-medium text-ink-soft">
        Outline
      </h2>
      <ol className="mt-2 flex flex-wrap gap-1.5">
        {outlineItems(sections).map((item) => (
          <li key={item.anchor}>
            <button
              type="button"
              onClick={() => revealAndFocusPart(document, item.anchor)}
              className={`inline-flex min-h-8 items-center gap-1 rounded-full border border-rule px-3 text-sm font-medium [overflow-wrap:anywhere] text-ink hover:border-field hover:bg-tint ${focusRing}`}
            >
              {item.title}
              {item.hidden ? <span className="font-normal text-ink-soft">(hidden)</span> : null}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

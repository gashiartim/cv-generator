import type { CSSProperties } from 'react'
import type { TemplatePreview } from '~/landing/template-preview'
import { templateNames } from '~/landing/template-names'

/** Where each sheet lies on the stack: the first preview is on top. */
const SHEET_PLACES = [
  'z-30 rotate-[1.5deg] translate-x-[6%]',
  'z-20 -rotate-[4deg] -translate-x-[14%] translate-y-[3%]',
  'z-10 rotate-[6deg] translate-x-[22%] translate-y-[6%]',
]

/**
 * Page 1 of the example CV in each template, as static images of the real
 * PDF (made by `pnpm landing:previews`), laid on each other like printed
 * sheets. No PDF library loads on the landing page.
 */
export function PaperStack({ previews }: { previews: readonly TemplatePreview[] }) {
  const shown = previews.slice(0, SHEET_PLACES.length)
  return (
    <figure className="relative mx-auto w-full max-w-[22rem] sm:max-w-[26rem]">
      <div className="relative grid">
        {shown.map((preview, index) => (
          <img
            key={preview.id}
            src={preview.src}
            width={preview.width}
            height={preview.height}
            alt={
              index === 0
                ? `Page 1 of an example CV for Jane Doe, Senior Frontend Engineer, in the ${preview.name} template: contact details, then Summary, Experience, Education and more sections.`
                : ''
            }
            fetchPriority={index === 0 ? 'high' : 'low'}
            decoding="async"
            className={`sheet-in col-start-1 row-start-1 h-auto w-full rounded-[2px] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.08),0_18px_40px_-12px_rgb(40_24_8/0.35)] ring-1 ring-black/5 ${SHEET_PLACES[index]}`}
            style={{ '--sheet-delay': `${(shown.length - 1 - index) * 120}ms` } as CSSProperties}
          />
        ))}
      </div>
      <figcaption className="relative z-40 mt-10 ml-auto max-w-[17rem] border-l-2 border-(--mark) pl-3 font-display text-[0.95rem] leading-snug text-(--ink-soft) italic">
        Real output, not a mock-up: page 1 of the example CV in the {templateNames(shown)}{' '}
        {shown.length === 1 ? 'template' : 'templates'}, drawn from the PDF that CraftCV makes.
      </figcaption>
    </figure>
  )
}

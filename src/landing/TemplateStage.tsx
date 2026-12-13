import { useId, useState, type CSSProperties } from 'react'
import { smallClass } from '~/landing/styles'
import type { TemplatePreview } from '~/landing/template-preview'
import { useCrossfade } from '~/landing/use-crossfade'

const FADE_MS = 200

/** Where the sheets that are not selected lie: left and right behind the main sheet. */
const SIDE_PLACES = [
  '-translate-x-[112%] translate-y-10 -rotate-[4deg] scale-[0.86] sm:-translate-x-[118%] sm:translate-y-12',
  'translate-x-[12%] translate-y-10 rotate-[4deg] scale-[0.86] sm:translate-x-[18%] sm:translate-y-12',
]

const sheetClass = 'absolute top-0 left-1/2 aspect-[680/962] w-[clamp(15rem,36vw,30rem)]'

const imageClass =
  'block h-full w-full rounded-[3px] bg-white shadow-sheet transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

/** The text alternative of the selected sheet. */
export function sheetAlt(preview: Pick<TemplatePreview, 'name'>): string {
  return `Page 1 of an example CV for Jane Doe, Senior Frontend Engineer, in the ${preview.name} template: contact details, then Summary, Experience, Education and more sections.`
}

/**
 * The wide stage below the hero: page 1 of the example CV in the selected
 * template, with the other templates behind it. The images are static
 * pictures of the real PDF (`pnpm landing:previews`): no PDF library loads
 * on the landing page. A radio group selects the template.
 */
export function TemplateStage({ previews }: { previews: readonly TemplatePreview[] }) {
  const legendId = useId()
  const [selectedId, setSelectedId] = useState(previews[0]?.id)
  const { shown: shownId, visible } = useCrossfade(selectedId, FADE_MS)
  const main = previews.find((preview) => preview.id === shownId) ?? previews[0]
  if (!main) return null
  const sides = previews.filter((preview) => preview.id !== main.id).slice(0, SIDE_PLACES.length)
  const fade = visible ? 'opacity-100' : 'opacity-0'

  return (
    <figure className="mt-12 flex w-full flex-col items-center gap-8 md:mt-16">
      {previews.length > 1 ? (
        <fieldset aria-labelledby={legendId} className="inline-flex rounded-full border border-rule bg-tint p-1">
          <legend id={legendId} className="sr-only">
            Template
          </legend>
          {previews.map((preview) => (
            <label
              key={preview.id}
              className={`relative cursor-pointer rounded-full px-4 py-2 font-bold text-ink-soft transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] has-checked:bg-ink has-checked:text-canvas has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent forced-colors:has-checked:underline motion-reduce:transition-none sm:px-5 ${smallClass}`}
            >
              <input
                type="radio"
                name="landing-template"
                value={preview.id}
                checked={preview.id === selectedId}
                onChange={() => setSelectedId(preview.id)}
                className="sr-only"
              />
              {preview.name}
            </label>
          ))}
        </fieldset>
      ) : null}

      <div className="relative h-[clamp(24rem,60vw,44rem)] w-full max-w-5xl overflow-hidden [mask-image:linear-gradient(to_bottom,#000_78%,transparent)]">
        <div className={`${sheetClass} z-20 -translate-x-1/2`}>
          <div className="sheet-in h-full">
            <img
              src={main.src}
              width={main.width}
              height={main.height}
              alt={sheetAlt(main)}
              fetchPriority="high"
              decoding="async"
              className={`${imageClass} ${fade}`}
            />
          </div>
        </div>
        {sides.map((preview, index) => (
          <div key={index} className={`${sheetClass} z-10 ${SIDE_PLACES[index]}`}>
            <div className="sheet-in h-full" style={{ '--sheet-delay': '120ms' } as CSSProperties}>
              <img
                src={preview.src}
                width={preview.width}
                height={preview.height}
                alt=""
                fetchPriority="low"
                decoding="async"
                className={`${imageClass} ${fade}`}
              />
            </div>
          </div>
        ))}
      </div>

      <figcaption className={`max-w-[60ch] px-5 text-center text-ink-soft ${smallClass}`}>
        Real output, not a mock-up: page 1 of the example CV in the {main.name} template, drawn from the PDF that CraftCV
        makes.
      </figcaption>
    </figure>
  )
}

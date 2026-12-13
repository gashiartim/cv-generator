import { smallClass } from '~/landing/styles'
import type { TemplatePreview } from '~/landing/template-preview'

/** Some accent colours, as in the Style options. Decoration only. */
const SWATCHES = ['#1d4ed8', '#0f766e', '#9f1239', '#1f2937']

/** The example CV in each template, side by side, with accent colours below. */
export function TemplatesSketch({ previews }: { previews: readonly TemplatePreview[] }) {
  return (
    <div className="flex flex-col gap-8">
      <ul className="grid grid-cols-3 gap-3 sm:gap-6">
        {previews.slice(0, 3).map((preview) => (
          <li key={preview.id} className="flex flex-col gap-3">
            <img src={preview.src} width={preview.width} height={preview.height} alt="" loading="lazy" decoding="async" className="h-auto w-full rounded-[2px] bg-white shadow-sheet" />
            <span className={`font-bold ${smallClass}`}>{preview.name}</span>
          </li>
        ))}
      </ul>
      <div aria-hidden className="flex items-center gap-2.5">
        {SWATCHES.map((colour, index) => (
          <span
            key={colour}
            className={`size-7 rounded-full ring-1 ring-black/15 forced-color-adjust-none ${index === 0 ? 'outline-2 outline-offset-2 outline-ink' : ''}`}
            style={{ backgroundColor: colour }}
          />
        ))}
      </div>
    </div>
  )
}

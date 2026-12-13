import { smallClass } from '~/landing/styles'
import type { TemplatePreview } from '~/landing/template-preview'

const NAMES = ['Frontend role', 'Agency application', 'Research post']

/** A drawing of the CV list: one CV for each job application. Decoration only. */
export function CVListSketch({ previews }: { previews: readonly TemplatePreview[] }) {
  return (
    <div aria-hidden className="grid grid-cols-3 gap-3 sm:gap-4">
      {previews.slice(0, NAMES.length).map((preview, index) => (
        <div key={preview.id} className="flex flex-col gap-3 rounded-xl bg-band-ink/8 p-2.5 sm:p-3">
          <img src={preview.src} width={preview.width} height={preview.height} alt="" loading="lazy" decoding="async" className="h-auto w-full rounded-[2px] bg-white" />
          <span className={`font-bold ${smallClass}`}>{NAMES[index]}</span>
        </div>
      ))}
    </div>
  )
}

import { smallClass } from '~/landing/styles'
import type { TemplatePreview } from '~/landing/template-preview'

const FIELDS = [
  { label: 'Name', value: 'Jane Doe' },
  { label: 'Professional title', value: 'Senior Frontend Engineer', focused: true },
  { label: 'Email', value: 'jane.doe@example.com' },
  { label: 'Summary', value: 'Frontend engineer with 8 years of experience in accessible web apps.', tall: true },
]

/** A drawing of the Editor: some fields of the form next to the page in the Preview. Decoration only. */
export function EditorSketch({ preview }: { preview: TemplatePreview | undefined }) {
  return (
    <div aria-hidden className="grid overflow-hidden rounded-2xl bg-surface shadow-sheet sm:grid-cols-2">
      <div className="flex flex-col gap-4 p-5">
        {FIELDS.map(({ label, value, focused, tall }) => (
          <div key={label} className={`flex flex-col gap-1.5 ${smallClass}`}>
            <span className="font-bold">{label}</span>
            <span
              className={`rounded-lg border bg-canvas px-3 py-2 ${tall ? 'min-h-20' : ''} ${focused ? 'border-accent outline-2 -outline-offset-1 outline-accent' : 'border-ink-soft'}`}
            >
              {value}
              {focused ? <span className="ml-px inline-block h-[1.1em] w-px translate-y-[0.2em] bg-ink" /> : null}
            </span>
          </div>
        ))}
      </div>
      {preview ? (
        <div className="hidden place-items-center bg-tint p-5 sm:grid">
          <img src={preview.src} width={preview.width} height={preview.height} alt="" loading="lazy" decoding="async" className="w-full max-w-60 rounded-[2px] bg-white shadow-sheet" />
        </div>
      ) : null}
    </div>
  )
}

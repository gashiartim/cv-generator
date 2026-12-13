import { landingFeatures } from '~/landing/features'
import { kickerClass } from '~/landing/styles'
import type { TemplatePreview } from '~/landing/template-preview'

/** What is in CraftCV: a numbered list in two columns, with hairline rules. */
export function FeatureList({ previews }: { previews: readonly TemplatePreview[] }) {
  return (
    <section aria-labelledby="landing-features" className="border-t border-(--rule)">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:py-28">
        <header className="flex flex-col gap-4 md:sticky md:top-8 md:self-start">
          <p className={kickerClass}>What is in it</p>
          <h2 id="landing-features" className="font-display text-4xl leading-tight font-bold text-balance text-(--ink)">
            A careful tool for one careful document.
          </h2>
        </header>
        <ol className="grid gap-x-10 sm:grid-cols-2">
          {landingFeatures(previews).map((feature, index) => (
            <li key={feature.title} className="flex gap-4 border-t border-(--rule) py-6">
              <span aria-hidden className="w-7 shrink-0 font-display text-lg text-(--mark) tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-xl font-bold text-(--ink)">{feature.title}</h3>
                <p className="leading-relaxed text-(--ink-soft)">{feature.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

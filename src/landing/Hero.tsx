import { ArrowRight } from 'lucide-react'
import type { StartLinkComponent } from '~/landing/start-link'
import { bodyClass, startButtonClass } from '~/landing/styles'
import type { TemplatePreview } from '~/landing/template-preview'
import { TemplateStage } from '~/landing/TemplateStage'

/** The first screen: what CraftCV is, the one action, and real pages of its output. */
export function Hero({ StartLink, previews }: { StartLink: StartLinkComponent; previews: readonly TemplatePreview[] }) {
  return (
    <section aria-labelledby="landing-title" className="flex flex-col items-center pt-10 text-center md:pt-20">
      <div className="flex flex-col items-center gap-6 px-5 sm:px-8">
        <h1
          id="landing-title"
          className="max-w-[14ch] font-display text-[clamp(3rem,7.6vw,7.25rem)] leading-[0.95] font-bold tracking-[-0.035em] text-balance"
        >
          Write your CV next to the real PDF.
        </h1>
        <p className={`max-w-[40ch] text-ink-soft ${bodyClass}`}>Free. No sign-up. Your CV is never uploaded.</p>
        <StartLink className={startButtonClass}>
          Start a CV
          <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </StartLink>
      </div>
      <TemplateStage previews={previews} />
    </section>
  )
}

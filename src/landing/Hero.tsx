import { ArrowRight } from 'lucide-react'
import { PaperStack } from '~/landing/PaperStack'
import type { StartLinkComponent } from '~/landing/start-link'
import { kickerClass, startButtonClass } from '~/landing/styles'
import type { TemplatePreview } from '~/landing/template-preview'

/** The first screen: what CraftCV is, the one action, and a real page of its output. */
export function Hero({ StartLink, previews }: { StartLink: StartLinkComponent; previews: readonly TemplatePreview[] }) {
  return (
    <section
      aria-labelledby="landing-title"
      className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-12 pb-20 sm:px-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10 md:pt-20 md:pb-28"
    >
      <div className="flex flex-col items-start gap-7">
        <p className={kickerClass}>A free CV editor for your browser</p>
        <h1
          id="landing-title"
          className="font-display text-[clamp(2.6rem,7vw,5.4rem)] leading-[0.98] font-bold tracking-[-0.02em] text-balance text-(--ink)"
        >
          Write your CV next to the <em className="font-normal text-(--mark)">real</em> PDF.
        </h1>
        <p className="max-w-[34rem] font-display text-xl leading-relaxed text-pretty text-(--ink-soft)">
          The Preview beside the form draws the pages of your PDF while you type. What you see is the file you
          download. There is no account and no paywall, and your CV stays in this browser.
        </p>
        <div className="flex flex-col items-start gap-3 pt-2">
          <StartLink className={startButtonClass}>
            Start a CV
            <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </StartLink>
          <p className="text-sm text-(--ink-soft)">Free. No sign-up. Your CV is never uploaded.</p>
        </div>
      </div>
      <PaperStack previews={previews} />
    </section>
  )
}

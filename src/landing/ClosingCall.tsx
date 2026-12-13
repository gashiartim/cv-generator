import { ArrowRight } from 'lucide-react'
import type { StartLinkComponent } from '~/landing/start-link'
import { bodyClass, columnClass, startButtonClass } from '~/landing/styles'

/** The last screen: the same one action as the first. */
export function ClosingCall({ StartLink, text }: { StartLink: StartLinkComponent; text: string }) {
  return (
    <section aria-labelledby="landing-start" className="border-t border-rule py-24 md:py-36">
      <div className={`${columnClass} flex flex-col items-center gap-7 text-center`}>
        <h2
          id="landing-start"
          className="max-w-[20ch] font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] font-bold tracking-[-0.03em] text-balance"
        >
          Start from a blank page, an example CV or a backup file.
        </h2>
        <p className={`max-w-[50ch] text-ink-soft ${bodyClass}`}>{text}</p>
        <StartLink className={startButtonClass}>
          Start a CV
          <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </StartLink>
      </div>
    </section>
  )
}

import { ArrowRight } from 'lucide-react'
import type { StartLinkComponent } from '~/landing/start-link'
import { startButtonClass } from '~/landing/styles'

/** The last screen: the same one action as the first. */
export function ClosingCall({ StartLink }: { StartLink: StartLinkComponent }) {
  return (
    <section aria-labelledby="landing-start" className="mx-auto flex max-w-3xl flex-col items-center gap-8 px-5 py-24 text-center sm:px-8 md:py-32">
      <h2 id="landing-start" className="font-display text-[clamp(2rem,5vw,3.25rem)] leading-tight text-balance text-(--ink)">
        Start from a blank page, from an example CV <em className="text-(--mark)">or</em> from a backup file.
      </h2>
      <StartLink className={startButtonClass}>
        Start a CV
        <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
      </StartLink>
    </section>
  )
}

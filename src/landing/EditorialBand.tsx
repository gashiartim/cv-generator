import type { ReactNode } from 'react'
import type { BandCopy } from '~/landing/band-copy'
import { bodyClass, columnClass, headingClass } from '~/landing/styles'

const TONES = {
  plain: { section: 'border-t border-rule', paragraph: 'text-ink-soft' },
  band: { section: 'bg-band text-band-ink', paragraph: 'text-band-soft' },
} as const

type EditorialBandProps = {
  id: string
  copy: BandCopy
  /** The picture of the band, beside the text (below it on a narrow screen). */
  visual: ReactNode
  /** The picture on the left on a wide screen. */
  flip?: boolean
  tone?: keyof typeof TONES
  /** More content below the text and the picture. */
  children?: ReactNode
}

/** One band of the landing page: a heading, its paragraphs and a picture, side by side. */
export function EditorialBand({ id, copy, visual, flip = false, tone = 'plain', children }: EditorialBandProps) {
  const { section, paragraph } = TONES[tone]
  return (
    <section aria-labelledby={id} className={`py-20 md:py-32 ${section}`}>
      <div className={`${columnClass} flex flex-col gap-12`}>
        <div
          className={`grid items-center gap-12 md:gap-16 ${flip ? 'md:grid-cols-[7fr_5fr]' : 'md:grid-cols-[5fr_7fr]'}`}
        >
          <div className={`flex flex-col gap-5 ${flip ? 'md:order-2' : ''}`}>
            <h2 id={id} className={headingClass}>
              {copy.title}
            </h2>
            {copy.paragraphs.map((text) => (
              <p key={text} className={`max-w-[60ch] ${bodyClass} ${paragraph}`}>
                {text}
              </p>
            ))}
          </div>
          <div className={flip ? 'md:order-1' : ''}>{visual}</div>
        </div>
        {children}
      </div>
    </section>
  )
}

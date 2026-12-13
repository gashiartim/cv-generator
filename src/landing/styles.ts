/**
 * The shared look of the landing page (Tailwind classes on the colour tokens
 * of app.css). Three text sizes below the hero: heading, body and small.
 */

export const landingFocusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent'

/** The page column. */
export const columnClass = 'mx-auto w-full max-w-6xl px-5 sm:px-8'

/** A section heading (h2). */
export const headingClass =
  'font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] font-bold tracking-[-0.025em] text-balance'

/** Body text: one size for all paragraphs and lists. */
export const bodyClass = 'text-lg leading-relaxed'

/** Small text: captions, labels and the footer. */
export const smallClass = 'text-[0.9375rem] leading-normal'

/** The one primary action: a pill in the accent colour. */
export const startButtonClass = [
  'group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-accent px-7 py-3 text-lg font-bold text-accent-ink',
  'transition-[translate,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
  'hover:-translate-y-px hover:shadow-[0_10px_24px_-10px_var(--accent)] motion-reduce:transition-none',
  landingFocusRing,
].join(' ')

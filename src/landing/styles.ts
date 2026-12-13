/** The shared look of the landing page (Tailwind classes on the `.landing` colour tokens in app.css). */

export const landingFocusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--mark)'

/** The one primary action: ink on paper, square corners like a printed label. */
export const startButtonClass = [
  'group inline-flex min-h-12 items-center gap-3 rounded-sm bg-(--ink) px-6 py-3 font-display text-lg font-bold text-(--paper)',
  'shadow-[4px_4px_0_0_var(--mark)] transition-[translate,box-shadow] duration-150',
  'hover:-translate-x-px hover:-translate-y-px hover:shadow-[6px_6px_0_0_var(--mark)]',
  'active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_0_var(--mark)] motion-reduce:transition-none',
  landingFocusRing,
].join(' ')

/** A small-caps label above a heading. */
export const kickerClass = 'font-display text-sm tracking-[0.18em] text-(--mark) uppercase'

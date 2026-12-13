/**
 * The shared look of the app controls (Tailwind classes on the colour tokens
 * of app.css: canvas, surface, tint, ink, ink-soft, rule, field, accent; dark
 * mode is in the tokens). Each text colour has a contrast of at least 4.5:1 on
 * its background, and the focus outline (the accent) at least 3:1 on each
 * surface (measured, see app.css).
 */

export const labelClass = 'text-sm font-medium text-ink'

export const descriptionClass = 'text-xs text-ink-soft'

export const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/**
 * A text field, select or other input. The border has a contrast of at least
 * 3:1 on the panel (WCAG 1.4.11: the field token); the focus is a solid 2 px
 * outline, as on buttons. A disabled field has a light border (WCAG exempts
 * inactive controls).
 */
export const inputBorderClass = 'border border-field disabled:border-rule'

export const inputClass = [
  `block w-full min-h-10 rounded-lg ${inputBorderClass} bg-surface px-3 py-2 text-sm text-ink`,
  'placeholder:text-ink-soft disabled:cursor-not-allowed disabled:bg-tint disabled:text-ink-soft',
  'focus:border-accent focus:outline-2 focus:-outline-offset-1 focus:outline-accent',
].join(' ')

/** A square icon button: 36 × 36 CSS pixels (WCAG 2.2 target size). */
export const iconButtonClass = [
  'inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-ink-soft',
  'hover:bg-tint hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent',
  focusRing,
].join(' ')

export const dangerIconButtonClass = [
  iconButtonClass,
  'hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950 dark:hover:text-red-300',
].join(' ')

export const secondaryButtonClass = [
  'inline-flex min-h-10 items-center gap-2 rounded-full border border-rule bg-surface px-4 py-2 text-sm font-bold text-ink',
  'hover:bg-tint',
  focusRing,
].join(' ')

export const primaryButtonClass = [
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-bold text-accent-ink',
  'hover:bg-accent/90 disabled:cursor-wait disabled:opacity-70',
  focusRing,
].join(' ')

/** A page heading (h1) of an app screen, in the display typeface. */
export const pageTitleClass = 'font-display text-[clamp(2rem,4vw,2.75rem)] leading-tight font-bold tracking-[-0.025em] text-ink'

/** The line below a page heading. */
export const pageSubtitleClass = 'text-[0.9375rem] text-ink-soft'

export const visuallyHidden = 'sr-only'

/*
 * Forced colours (Windows High Contrast): the browser removes box shadows
 * (rings) and replaces author colours, so a state that is shown with a ring
 * or a colour must also have a mark that stays (WCAG 1.4.11).
 */

/** A checked option card (the card holds a visually hidden radio): a thick border in the system Highlight colour. */
export const forcedColorsCheckedCardClass =
  'forced-colors:has-[:checked]:border-4 forced-colors:has-[:checked]:border-[Highlight]'

/** A selected item with no border (for example a tab): its text is underlined. */
export const forcedColorsSelectedTextClass =
  'forced-colors:underline forced-colors:decoration-2 forced-colors:underline-offset-4'

/** A pressed toggle button (`aria-pressed`, shown with a background): a Highlight outline inside the button. */
export const forcedColorsPressedClass =
  'forced-colors:aria-pressed:outline-2 forced-colors:aria-pressed:-outline-offset-4 forced-colors:aria-pressed:outline-[Highlight]'

/** An element whose colour is the content (for example a colour swatch): its colours stay as they are. */
export const keepColorsClass = 'forced-color-adjust-none'

/**
 * The shared look of the editor controls (Tailwind classes), in the tokens of
 * the app: slate, rounded corners, dark mode with `dark:`.
 * Each text colour has a contrast of at least 4.5:1 on its background, and
 * each focus outline (blue-600 / blue-400) at least 3:1 (measured: 5.2:1 on
 * white, 7.0:1 on slate-900).
 */

export const labelClass = 'text-sm font-medium text-slate-700 dark:text-slate-200'

export const descriptionClass = 'text-xs text-slate-600 dark:text-slate-400'

export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400'

/**
 * A text field, select or other input. The border has a contrast of at least
 * 3:1 on the panel (WCAG 1.4.11: slate-500 is 4.8:1 on white and 3.1:1 on
 * slate-800); the focus is a solid 2 px outline, as on buttons. A disabled
 * field has a light border (WCAG exempts inactive controls).
 */
export const inputBorderClass = 'border border-slate-500 disabled:border-slate-300 dark:disabled:border-slate-700'

export const inputClass = [
  `block w-full min-h-10 rounded-lg ${inputBorderClass} bg-white px-3 py-2 text-sm text-slate-900`,
  'placeholder:text-slate-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500',
  'dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400 dark:disabled:bg-slate-800',
  'focus:border-blue-600 focus:outline-2 focus:-outline-offset-1 focus:outline-blue-600',
  'dark:focus:border-blue-400 dark:focus:outline-blue-400',
].join(' ')

/** A square icon button: 36 × 36 CSS pixels (WCAG 2.2 target size). */
export const iconButtonClass = [
  'inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-600',
  'hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent',
  'dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
  focusRing,
].join(' ')

export const dangerIconButtonClass = [
  iconButtonClass,
  'hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950 dark:hover:text-red-300',
].join(' ')

export const secondaryButtonClass = [
  'inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800',
  'hover:bg-slate-100 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800',
  focusRing,
].join(' ')

export const primaryButtonClass = [
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm',
  'hover:bg-slate-800 disabled:cursor-wait disabled:opacity-70 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100',
  focusRing,
].join(' ')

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

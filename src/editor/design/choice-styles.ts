import { forcedColorsCheckedCardClass } from '~/ui/styles'

/**
 * The look of the option cards in the design panel. The radio input is
 * visually hidden in the card; the card shows the checked state and the focus.
 * The checked card has a thicker edge (a ring in addition to the border), so
 * the state does not depend on colour only (WCAG 1.4.1); in forced colours,
 * where rings are removed, a thick Highlight border.
 */
export const choiceCardClass = [
  'relative flex cursor-pointer flex-col rounded-xl border-2 border-slate-200 bg-white',
  'hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-500',
  'has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:checked]:ring-2 has-[:checked]:ring-blue-600',
  'dark:has-[:checked]:border-blue-400 dark:has-[:checked]:bg-blue-950 dark:has-[:checked]:ring-blue-400',
  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-600',
  'dark:has-[:focus-visible]:outline-blue-400',
  forcedColorsCheckedCardClass,
].join(' ')

export const legendClass = 'mb-2 text-sm font-semibold text-slate-900 dark:text-white'

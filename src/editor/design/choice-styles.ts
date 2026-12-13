import { forcedColorsCheckedCardClass } from '~/ui/styles'

/**
 * The look of the option cards in the design panel. The radio input is
 * visually hidden in the card; the card shows the checked state and the focus.
 * The checked card has a thicker edge (a ring in addition to the border), so
 * the state does not depend on colour only (WCAG 1.4.1); in forced colours,
 * where rings are removed, a thick Highlight border.
 */
export const choiceCardClass = [
  'relative flex cursor-pointer flex-col rounded-xl border-2 border-rule bg-surface',
  'hover:border-field',
  'has-[:checked]:border-accent has-[:checked]:ring-2 has-[:checked]:ring-accent',
  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
  forcedColorsCheckedCardClass,
].join(' ')

export const legendClass = 'mb-2 text-sm font-semibold text-ink'

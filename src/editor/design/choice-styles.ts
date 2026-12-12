/**
 * The look of the option cards in the design panel. The radio input is
 * visually hidden in the card; the card shows the checked state and the focus.
 */
export const choiceCardClass = [
  'relative flex cursor-pointer flex-col rounded-xl border-2 border-slate-200 bg-white',
  'hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-500',
  'has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 dark:has-[:checked]:border-blue-400 dark:has-[:checked]:bg-blue-950',
  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-600',
  'dark:has-[:focus-visible]:outline-blue-400',
].join(' ')

export const legendClass = 'mb-2 text-sm font-semibold text-slate-900 dark:text-white'

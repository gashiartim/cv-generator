import type { HintRule } from '~/hints/hint-rule'
import { bulletTooLongRule } from '~/hints/rules/bullet-too-long'
import { contactReachableRule } from '~/hints/rules/contact-reachable'
import { datesInOrderRule } from '~/hints/rules/dates-in-order'
import { experienceWithoutBulletsRule } from '~/hints/rules/experience-without-bullets'
import { pageCountRule } from '~/hints/rules/page-count'
import { summaryMissingRule } from '~/hints/rules/summary-missing'
import { summaryTooLongRule } from '~/hints/rules/summary-too-long'

/**
 * The one ordered list of hint rules, and the order of the hints. To add a
 * rule, write its module and add it here. The runner knows no rule.
 */
export const hintRules: readonly HintRule[] = [
  contactReachableRule,
  summaryMissingRule,
  summaryTooLongRule,
  experienceWithoutBulletsRule,
  bulletTooLongRule,
  datesInOrderRule,
  pageCountRule,
]

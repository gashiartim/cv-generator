import type { CVDate, EndDate } from '~/cv'
import { visibleEntries } from '~/hints/cv-walk'
import { entryLabel } from '~/hints/entry-label'
import type { HintRule } from '~/hints/hint-rule'

export const DATES_IN_ORDER_RULE_ID = 'dates-in-order'

/**
 * Months since year 0 of the earliest moment the date can mean (month
 * unknown: January) or of the latest (month unknown: December). A date that
 * is text, or "present", has no position and is not compared.
 */
function position(date: CVDate | EndDate | null | undefined, unknownMonth: number): number | null {
  if (!date || date.kind !== 'date') return null
  return date.year * 12 + (date.month ?? unknownMonth)
}

/**
 * Issue #16: "dates not in order". An entry whose start date is after its
 * end date. When a month is missing, the rule gives the benefit of the doubt.
 */
export const datesInOrderRule: HintRule = {
  id: DATES_IN_ORDER_RULE_ID,
  check: (cv) =>
    visibleEntries(cv).flatMap(({ section, entry, index }) => {
      const start = position(entry.startDate, 1)
      const end = position(entry.endDate, 12)
      if (start === null || end === null || start <= end) return []
      const label = entryLabel(entry, index)
      return [
        {
          id: `${DATES_IN_ORDER_RULE_ID}:${entry.id}`,
          ruleId: DATES_IN_ORDER_RULE_ID,
          message: `"${label}" in ${section.title} starts after it ends. Check the start date and the end date.`,
          target: { scope: 'section' as const, label, sectionId: section.id, entryId: entry.id },
        },
      ]
    }),
}

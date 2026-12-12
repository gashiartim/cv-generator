import { toPlainText } from '~/cv'
import { visibleSections, wordCount } from '~/hints/cv-walk'
import type { HintRule } from '~/hints/hint-rule'

export const SUMMARY_TOO_LONG_RULE_ID = 'summary-too-long'

/** Issue #16: "summary longer than about 80 words". */
export const SUMMARY_MAX_WORDS = 80

export const summaryTooLongRule: HintRule = {
  id: SUMMARY_TOO_LONG_RULE_ID,
  check: (cv) =>
    visibleSections(cv).flatMap((section) => {
      if (section.type !== 'summary') return []
      const words = wordCount(toPlainText(section.content.text))
      if (words <= SUMMARY_MAX_WORDS) return []
      return [
        {
          id: `${SUMMARY_TOO_LONG_RULE_ID}:${section.id}`,
          ruleId: SUMMARY_TOO_LONG_RULE_ID,
          message: `The ${section.title} section has ${words} words. Try to keep it to about ${SUMMARY_MAX_WORDS} words.`,
          target: { scope: 'section' as const, label: section.title, sectionId: section.id },
        },
      ]
    }),
}

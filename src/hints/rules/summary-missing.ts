import { isRichTextEmpty } from '~/cv'
import { visibleSections } from '~/hints/cv-walk'
import type { HintRule } from '~/hints/hint-rule'

export const SUMMARY_MISSING_RULE_ID = 'summary-missing'

/**
 * Issue #16: "no summary". For each shown Summary section with no text. A CV
 * with no Summary section, or with a hidden one, gets no hint: the user chose that.
 */
export const summaryMissingRule: HintRule = {
  id: SUMMARY_MISSING_RULE_ID,
  check: (cv) =>
    visibleSections(cv).flatMap((section) =>
      section.type === 'summary' && isRichTextEmpty(section.content.text)
        ? [
            {
              id: `${SUMMARY_MISSING_RULE_ID}:${section.id}`,
              ruleId: SUMMARY_MISSING_RULE_ID,
              message: `The ${section.title} section is empty. Two or three sentences about who you are help a reader at once.`,
              target: { scope: 'section' as const, label: section.title, sectionId: section.id },
            },
          ]
        : [],
    ),
}

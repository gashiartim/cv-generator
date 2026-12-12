import { bulletText, visibleEntries } from '~/hints/cv-walk'
import { entryLabel } from '~/hints/entry-label'
import type { HintRule } from '~/hints/hint-rule'

export const EXPERIENCE_WITHOUT_BULLETS_RULE_ID = 'experience-without-bullets'

/** Issue #16: "Experience entry with no bullets". A bullet with no text does not count. */
export const experienceWithoutBulletsRule: HintRule = {
  id: EXPERIENCE_WITHOUT_BULLETS_RULE_ID,
  check: (cv) =>
    visibleEntries(cv).flatMap(({ section, entry, index }) => {
      if (section.type !== 'experience') return []
      if ((entry.bullets ?? []).some((bullet) => bulletText(bullet) !== '')) return []
      const label = entryLabel(entry, index)
      return [
        {
          id: `${EXPERIENCE_WITHOUT_BULLETS_RULE_ID}:${entry.id}`,
          ruleId: EXPERIENCE_WITHOUT_BULLETS_RULE_ID,
          message: `"${label}" in ${section.title} has no bullets. Short statements of what you did and achieved are easy to read.`,
          target: { scope: 'section' as const, label, sectionId: section.id, entryId: entry.id },
        },
      ]
    }),
}

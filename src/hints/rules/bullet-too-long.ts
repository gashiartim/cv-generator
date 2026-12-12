import { bulletText, visibleEntries } from '~/hints/cv-walk'
import { entryLabel } from '~/hints/entry-label'
import type { Hint } from '~/hints/hint'
import type { HintRule } from '~/hints/hint-rule'

export const BULLET_TOO_LONG_RULE_ID = 'bullet-too-long'

/**
 * Issue #16: "bullet longer than two lines". The rule has no layout, so it
 * counts characters. A line of a bullet holds about 100 characters in the
 * templates at normal density (A4, body text of 9.5 pt), so two lines are
 * about 200 characters.
 */
export const BULLET_MAX_CHARACTERS = 200

export const bulletTooLongRule: HintRule = {
  id: BULLET_TOO_LONG_RULE_ID,
  check: (cv) =>
    visibleEntries(cv).flatMap(({ section, entry, index }) =>
      (entry.bullets ?? []).flatMap((bullet, bulletIndex): Hint[] => {
        if (bulletText(bullet).length <= BULLET_MAX_CHARACTERS) return []
        const label = `Bullet ${bulletIndex + 1} of ${entryLabel(entry, index)}`
        return [
          {
            id: `${BULLET_TOO_LONG_RULE_ID}:${bullet.id}`,
            ruleId: BULLET_TOO_LONG_RULE_ID,
            message: `${label} in ${section.title} is longer than two lines. Split it, or keep the main point.`,
            target: { scope: 'section', label, sectionId: section.id, entryId: entry.id, bulletId: bullet.id },
          },
        ]
      }),
    ),
}

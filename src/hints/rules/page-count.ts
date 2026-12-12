import type { HintRule } from '~/hints/hint-rule'

export const PAGE_COUNT_RULE_ID = 'page-count'

/** Issue #16: "more than two pages". */
export const MAX_PAGES = 2

export const pageCountRule: HintRule = {
  id: PAGE_COUNT_RULE_ID,
  check: (_cv, { pageCount }) =>
    pageCount !== null && pageCount > MAX_PAGES
      ? [
          {
            id: PAGE_COUNT_RULE_ID,
            ruleId: PAGE_COUNT_RULE_ID,
            message: `The CV has ${pageCount} pages. A CV of ${MAX_PAGES} pages or fewer is easier to read: keep the most recent and most relevant content.`,
            target: { scope: 'document' },
          },
        ]
      : [],
}

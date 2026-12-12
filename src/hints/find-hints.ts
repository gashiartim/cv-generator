import type { CV } from '~/cv'
import type { Hint, HintFacts } from '~/hints/hint'
import { hintRules } from '~/hints/hint-rules'
import { runHintRules } from '~/hints/run-hint-rules'

/** The hints for a CV, in the order of the rule list. Pure: the same input gives the same hints. */
export function findHints(cv: CV, facts: HintFacts): Hint[] {
  return runHintRules(hintRules, cv, facts)
}

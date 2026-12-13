import type { CV } from '~/cv'
import type { HintFacts, Hint } from '~/hints/hint'
import type { HintRule } from '~/hints/hint-rule'

/** Runs the rules in the given order and joins their hints. It knows no rule. */
export function runHintRules(rules: readonly HintRule[], cv: CV, facts: HintFacts): Hint[] {
  return rules.flatMap((rule) => rule.check(cv, facts))
}

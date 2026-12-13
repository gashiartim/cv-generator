import type { CV } from '~/cv'
import type { Hint, HintFacts } from '~/hints/hint'

/** One check with one job. It returns the hints for the problems it finds, in CV order. */
export interface HintRule {
  /** Unique and stable: it is part of each hint id. */
  readonly id: string
  check(cv: CV, facts: HintFacts): Hint[]
}

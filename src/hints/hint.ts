/** The contact fields that a hint can point to. */
export type ContactHintField = 'email' | 'phone'

/** Where a hint points in the CV. `label` names the place for a link ("Go to Experience"). */
export type HintTarget =
  | { scope: 'document' }
  | { scope: 'contact-details'; label: string; field: ContactHintField }
  | { scope: 'section'; label: string; sectionId: string; entryId?: string; bulletId?: string }

/**
 * A non-blocking suggestion to improve a CV. A hint is never an error: it
 * blocks no edit and no download. There is no score and no severity.
 */
export type Hint = {
  /**
   * Stable while the same problem exists in the same place, so a list can
   * keep its items between changes. Made from the rule id and the subject.
   */
  id: string
  ruleId: string
  /** Plain language, with the terms of the glossary. */
  message: string
  target: HintTarget
}

/** What the CV itself does not say: facts about the rendered PDF. */
export type HintFacts = {
  /** The page count of the rendered PDF, or null before the first render. */
  pageCount: number | null
}

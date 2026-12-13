import type { HintTarget } from '~/hints'
import { bulletAnchor, CONTACT_DETAILS_ANCHOR, contactFieldAnchor, entryAnchor, sectionAnchor } from '~/editor/shell/anchors'

type AnchorsOf = { [Scope in HintTarget['scope']]: (target: Extract<HintTarget, { scope: Scope }>) => string[] }

/**
 * The element ids that show a place of a hint, the most exact first. A new
 * target scope needs an entry here: the type check fails until it has one.
 */
const anchorsByScope: AnchorsOf = {
  document: () => [],
  'contact-details': (target) => [contactFieldAnchor(target.field), CONTACT_DETAILS_ANCHOR],
  section: (target) => [
    ...(target.bulletId ? [bulletAnchor(target.bulletId)] : []),
    ...(target.entryId ? [entryAnchor(target.entryId)] : []),
    sectionAnchor(target.sectionId),
  ],
}

/** The ids of the elements for a target, most exact first. None for a target with no place in the form. */
export function targetAnchors(target: HintTarget): string[] {
  return (anchorsByScope[target.scope] as (target: HintTarget) => string[])(target)
}

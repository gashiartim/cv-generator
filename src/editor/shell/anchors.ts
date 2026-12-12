/**
 * The element ids of the parts of the form, so other parts (for example a
 * hint) can point to them with a link (`#id`) or move the focus there.
 */
export const CONTACT_DETAILS_ANCHOR = 'contact-details'

export function sectionAnchor(sectionId: string): string {
  return `section-${sectionId}`
}

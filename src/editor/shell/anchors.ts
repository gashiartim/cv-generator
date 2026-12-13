/**
 * The element ids of the parts of the form, so other parts (for example a
 * hint) can point to them with a link (`#id`) or move the focus there.
 */
export const CONTACT_DETAILS_ANCHOR = 'contact-details'

export function sectionAnchor(sectionId: string): string {
  return `section-${sectionId}`
}

/** An input of the contact details (for example a hint about a missing email). */
export function contactFieldAnchor(field: string): string {
  return `contact-details-${field}`
}

export function entryAnchor(entryId: string): string {
  return `entry-${entryId}`
}

export function bulletAnchor(bulletId: string): string {
  return `bullet-${bulletId}`
}

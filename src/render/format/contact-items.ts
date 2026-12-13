import type { ContactDetails } from '~/cv'
import { emailHref, linkHref, linkText, phoneHref } from '~/render/format/links'

export type ContactItem = {
  key: string
  text: string
  /** Absent when the item is not a link (the location). */
  href?: string
}

/**
 * The ways to reach the person that a template shows, in order: email, phone,
 * location, then the links. Empty fields are left out. Templates set only the look.
 */
export function contactItems(contact: ContactDetails): ContactItem[] {
  const items: ContactItem[] = []
  if (contact.email.trim()) items.push({ key: 'email', text: contact.email.trim(), href: emailHref(contact.email) })
  if (contact.phone.trim()) items.push({ key: 'phone', text: contact.phone.trim(), href: phoneHref(contact.phone) })
  if (contact.location.trim()) items.push({ key: 'location', text: contact.location.trim() })
  for (const link of contact.links) {
    const href = linkHref(link.url)
    if (href) items.push({ key: link.id, text: linkText(link), href })
  }
  return items
}

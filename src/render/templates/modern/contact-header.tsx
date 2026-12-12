import { Link, Text, View } from '@react-pdf/renderer'
import { Fragment } from 'react'
import type { ContactDetails } from '~/cv'
import { emailHref, linkHref, linkText, phoneHref } from '~/render/format/links'
import type { ModernStyles } from '~/render/templates/modern/styles'

type ContactItem = { key: string; text: string; href?: string }

const SEPARATOR = '  ·  '

function contactItems(contact: ContactDetails): ContactItem[] {
  const items: ContactItem[] = []
  if (contact.email.trim()) items.push({ key: 'email', text: contact.email.trim(), href: emailHref(contact.email) })
  if (contact.phone.trim()) items.push({ key: 'phone', text: contact.phone.trim(), href: phoneHref(contact.phone) })
  if (contact.location.trim()) items.push({ key: 'location', text: contact.location.trim() })
  for (const link of contact.links) {
    if (link.url.trim()) items.push({ key: link.id, text: linkText(link), href: linkHref(link.url) })
  }
  return items
}

type ContactHeaderProps = {
  contact: ContactDetails
  styles: Pick<ModernStyles, 'header' | 'name' | 'headline' | 'contactLine' | 'contactLink'>
}

/** Name, professional title, and the ways to reach the person, as real text with working links. */
export function ContactHeader({ contact, styles }: ContactHeaderProps) {
  const items = contactItems(contact)
  const name = contact.name.trim()
  const headline = contact.professionalTitle.trim()
  if (!name && !headline && items.length === 0) return null
  return (
    <View style={styles.header}>
      {name ? <Text style={styles.name}>{name}</Text> : null}
      {headline ? <Text style={styles.headline}>{headline}</Text> : null}
      {items.length > 0 ? (
        <Text style={styles.contactLine}>
          {items.map((item, index) => (
            <Fragment key={item.key}>
              {index > 0 ? SEPARATOR : null}
              {item.href ? (
                <Link src={item.href} style={styles.contactLink}>
                  {item.text}
                </Link>
              ) : (
                item.text
              )}
            </Fragment>
          ))}
        </Text>
      ) : null}
    </View>
  )
}

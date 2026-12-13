import { Link, Text, View } from '@react-pdf/renderer'
import { Fragment } from 'react'
import type { ContactDetails } from '~/cv'
import { contactItems } from '~/render/format/contact-items'
import type { ClassicStyles } from '~/render/templates/classic/styles'

const SEPARATOR = '  ·  '

type ContactHeaderProps = {
  contact: ContactDetails
  styles: Pick<ClassicStyles, 'header' | 'name' | 'headline' | 'contactLine' | 'contactLink'>
}

/** Name, professional title, and the ways to reach the person, centred, as real text with working links. */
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

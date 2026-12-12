import { Image, Link, Text, View } from '@react-pdf/renderer'
import type { ContactDetails } from '~/cv'
import { contactItems } from '~/render/format/contact-items'
import { photoToShow } from '~/render/templates/sidebar/photo'
import type { SidebarStyles } from '~/render/templates/sidebar/styles'

type ContactBlockProps = {
  contact: ContactDetails
  styles: Pick<
    SidebarStyles['layout'],
    'photo' | 'name' | 'headline' | 'contactList' | 'contactItem' | 'contactLink'
  >
}

/**
 * The top of the narrow column: the photo (when the user shows it), the name,
 * the professional title, and one line for each way to reach the person, as
 * real text with working links.
 */
export function ContactBlock({ contact, styles }: ContactBlockProps) {
  const photo = photoToShow(contact)
  const items = contactItems(contact)
  const name = contact.name.trim()
  const headline = contact.professionalTitle.trim()
  if (!photo && !name && !headline && items.length === 0) return null
  return (
    <View>
      {/* The photo is decoration: it has no text, so text readers skip it. */}
      {photo ? <Image src={photo} style={styles.photo} /> : null}
      {name ? <Text style={styles.name}>{name}</Text> : null}
      {headline ? <Text style={styles.headline}>{headline}</Text> : null}
      {items.length > 0 ? (
        <View style={styles.contactList}>
          {items.map((item) => (
            <Text key={item.key} style={styles.contactItem}>
              {item.href ? (
                <Link src={item.href} style={styles.contactLink}>
                  {item.text}
                </Link>
              ) : (
                item.text
              )}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  )
}

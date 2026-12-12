import { Link, Text, View } from '@react-pdf/renderer'
import type { ReactNode } from 'react'
import type { Bullet, RichText } from '~/cv'
import { RichTextSpans } from '~/render/primitives/rich-text'
import type { EntryHeaderProps, SectionParts } from '~/render/template'
import type { ClassicStyles } from '~/render/templates/classic/styles'

const LINK_SEPARATOR = ' · '

/** The section parts of Classic. Each part is a react-pdf component with the Classic styles. */
export function createClassicParts(styles: ClassicStyles): SectionParts {
  function SectionTitle({ children }: { children: string }) {
    return <Text style={styles.sectionTitle}>{children}</Text>
  }

  /** Title and date on the first row, subtitle and location on the second row. */
  function EntryHeader({ title, subtitle, date, location, link }: EntryHeaderProps) {
    const subtitleText = subtitle?.trim() ?? ''
    const locationText = location?.trim() ?? ''
    return (
      <View style={styles.entryHeader}>
        <View style={styles.entryRow}>
          <Text style={styles.entryTitle}>{title.trim()}</Text>
          {date ? <Text style={styles.entryDate}>{date}</Text> : null}
        </View>
        {subtitleText || locationText || link ? (
          <View style={styles.entryRow}>
            <Text style={styles.entrySubtitle}>
              {subtitleText}
              {subtitleText && link ? LINK_SEPARATOR : null}
              {link ? (
                <Link src={link.href} style={styles.link}>
                  {link.text}
                </Link>
              ) : null}
            </Text>
            {locationText ? <Text style={styles.entryLocation}>{locationText}</Text> : null}
          </View>
        ) : null}
      </View>
    )
  }

  function Paragraph({ text }: { text: RichText }) {
    return (
      <Text style={styles.paragraph}>
        <RichTextSpans text={text} linkStyle={styles.link} />
      </Text>
    )
  }

  function Detail({ children }: { children: ReactNode }) {
    return <Text style={styles.detail}>{children}</Text>
  }

  function BulletList({ bullets }: { bullets: readonly Bullet[] }) {
    return (
      <View style={styles.bulletList}>
        {bullets.map((bullet) => (
          <View key={bullet.id} style={styles.bullet}>
            <Text style={styles.bulletMark}>•</Text>
            <Text style={styles.bulletText}>
              <RichTextSpans text={bullet.text} linkStyle={styles.link} />
            </Text>
          </View>
        ))}
      </View>
    )
  }

  function InlineList({ label, items }: { label?: string; items: readonly string[] }) {
    return (
      <Text style={styles.inlineList}>
        {label ? <Text style={styles.inlineLabel}>{label}: </Text> : null}
        {items.join(', ')}
      </Text>
    )
  }

  return { SectionTitle, EntryHeader, Paragraph, Detail, BulletList, InlineList }
}

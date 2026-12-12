import { Link, Text, View } from '@react-pdf/renderer'
import type { ReactNode } from 'react'
import type { Bullet, RichText } from '~/cv'
import { RichTextSpans } from '~/render/primitives/rich-text'
import type { EntryHeaderProps, SectionParts } from '~/render/template'
import type { ModernStyles } from '~/render/templates/modern/styles'

/** Keeps an entry header together with the first lines below it. */
const HEADER_PRESENCE_AHEAD = 28

const SUBTITLE_SEPARATOR = ' · '

function joinFilled(values: readonly (string | undefined)[]): string {
  return values
    .map((value) => value?.trim() ?? '')
    .filter((value) => value !== '')
    .join(SUBTITLE_SEPARATOR)
}

/** The section parts of Modern. Each part is a react-pdf component with the Modern styles. */
export function createModernParts(styles: ModernStyles): SectionParts {
  function Entry({ children }: { children: ReactNode }) {
    return <View style={styles.entry}>{children}</View>
  }

  function EntryHeader({ title, subtitle, date, location, link }: EntryHeaderProps) {
    const secondLine = joinFilled([subtitle, location])
    return (
      <View wrap={false} minPresenceAhead={HEADER_PRESENCE_AHEAD}>
        <View style={styles.entryTitleRow}>
          <Text style={styles.entryTitle}>{title.trim()}</Text>
          {date ? <Text style={styles.entryDate}>{date}</Text> : null}
        </View>
        {secondLine || link ? (
          <Text style={styles.entrySubtitle}>
            {secondLine}
            {secondLine && link ? SUBTITLE_SEPARATOR : null}
            {link ? (
              <Link src={link.href} style={styles.link}>
                {link.text}
              </Link>
            ) : null}
          </Text>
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

  return { Entry, EntryHeader, Paragraph, Detail, BulletList, InlineList }
}

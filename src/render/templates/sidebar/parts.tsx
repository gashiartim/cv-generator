import { Link, Text, View } from '@react-pdf/renderer'
import type { ReactNode } from 'react'
import type { Bullet, RichText } from '~/cv'
import { RichTextSpans } from '~/render/primitives/rich-text'
import type { EntryHeaderProps, SectionParts } from '~/render/template'
import type { ColumnStyles } from '~/render/templates/sidebar/styles'

const SUBTITLE_SEPARATOR = ' · '

function joinFilled(values: readonly (string | undefined)[]): string {
  return values
    .map((value) => value?.trim() ?? '')
    .filter((value) => value !== '')
    .join(SUBTITLE_SEPARATOR)
}

type ColumnPartsOptions = {
  /** An unlabelled list shows one item per line (the narrow column), not one line with commas. */
  listItemPerLine: boolean
}

/** The section parts of one Sidebar column. Both columns use the same parts with their own styles. */
export function createColumnParts(styles: ColumnStyles, { listItemPerLine }: ColumnPartsOptions): SectionParts {
  function SectionTitle({ children }: { children: string }) {
    return <Text style={styles.sectionTitle}>{children}</Text>
  }

  function EntryHeader({ title, subtitle, date, location, link }: EntryHeaderProps) {
    const secondLine = joinFilled([subtitle, location])
    return (
      <View style={styles.entryHeader}>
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
    if (!label && listItemPerLine) {
      return (
        <View>
          {items.map((item, index) => (
            <Text key={index} style={styles.listItem}>
              {item}
            </Text>
          ))}
        </View>
      )
    }
    return (
      <Text style={styles.inlineList}>
        {label ? <Text style={styles.inlineLabel}>{label}: </Text> : null}
        {items.join(', ')}
      </Text>
    )
  }

  return { SectionTitle, EntryHeader, Paragraph, Detail, BulletList, InlineList }
}

import { Page, Text, View } from '@react-pdf/renderer'
import { SectionBody, sectionsToShow } from '~/render/sections/registry'
import type { Template, TemplateProps } from '~/render/template'
import { ContactHeader } from '~/render/templates/modern/contact-header'
import { createModernParts } from '~/render/templates/modern/parts'
import { createModernStyles } from '~/render/templates/modern/styles'
import { modernTokens } from '~/render/templates/modern/tokens'

/** Keeps a section title on the same page as the start of its content. */
const TITLE_PRESENCE_AHEAD = 40

function ModernPages({ cv, theme }: TemplateProps) {
  const styles = createModernStyles(theme)
  const parts = createModernParts(styles)
  return (
    <Page size={theme.page.size} style={styles.page}>
      <ContactHeader contact={cv.contactDetails} styles={styles} />
      {sectionsToShow(cv.sections).map((section) => (
        <View key={section.id} style={styles.section}>
          <Text style={styles.sectionTitle} minPresenceAhead={TITLE_PRESENCE_AHEAD}>
            {section.title.trim()}
          </Text>
          <SectionBody section={section} parts={parts} />
        </View>
      ))}
    </Page>
  )
}

/** One column, sans-serif, with the accent colour on titles. The default template. */
export const modernTemplate: Template = {
  id: 'modern',
  name: 'Modern',
  defaultFontPairId: 'inter',
  baseTokens: modernTokens,
  Pages: ModernPages,
}

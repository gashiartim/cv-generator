import { Page } from '@react-pdf/renderer'
import { SectionList } from '~/render/sections/section-list'
import type { Template, TemplateProps } from '~/render/template'
import { ContactHeader } from '~/render/templates/modern/contact-header'
import { createModernParts } from '~/render/templates/modern/parts'
import { createModernStyles } from '~/render/templates/modern/styles'
import { modernTokens } from '~/render/templates/modern/tokens'

function ModernPages({ cv, theme }: TemplateProps) {
  const styles = createModernStyles(theme)
  const parts = createModernParts(styles)
  return (
    <Page size={theme.page.size} style={styles.page}>
      <ContactHeader contact={cv.contactDetails} styles={styles} />
      <SectionList sections={cv.sections} parts={parts} theme={theme} />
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

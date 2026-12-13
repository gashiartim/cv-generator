import { Page } from '@react-pdf/renderer'
import { SectionList } from '~/render/sections/section-list'
import type { Template, TemplateProps } from '~/render/template'
import { ContactHeader } from '~/render/templates/classic/contact-header'
import { createClassicParts } from '~/render/templates/classic/parts'
import { createClassicStyles } from '~/render/templates/classic/styles'
import { classicTokens } from '~/render/templates/classic/tokens'

function ClassicPages({ cv, theme }: TemplateProps) {
  const styles = createClassicStyles(theme)
  const parts = createClassicParts(styles)
  return (
    <Page size={theme.page.size} style={styles.page}>
      <ContactHeader contact={cv.contactDetails} styles={styles} />
      <SectionList sections={cv.sections} parts={parts} theme={theme} />
    </Page>
  )
}

/** One column, serif, conventional: a centred header and ruled section titles. */
export const classicTemplate: Template = {
  id: 'classic',
  name: 'Classic',
  defaultFontPairId: 'source-serif',
  baseTokens: classicTokens,
  Pages: ClassicPages,
}

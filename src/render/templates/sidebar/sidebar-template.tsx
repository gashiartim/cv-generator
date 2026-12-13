import { Page, View } from '@react-pdf/renderer'
import { SectionList } from '~/render/sections/section-list'
import type { Template, TemplateProps } from '~/render/template'
import { splitColumns } from '~/render/templates/sidebar/columns'
import { ContactBlock } from '~/render/templates/sidebar/contact-block'
import { createColumnParts } from '~/render/templates/sidebar/parts'
import { createSidebarStyles } from '~/render/templates/sidebar/styles'
import { sidebarTokens } from '~/render/templates/sidebar/tokens'

/**
 * Two columns in one row. react-pdf splits both columns at the page end and
 * continues each one on the next page, so a long column never cuts or covers
 * content. The PDF text has the order of the elements: the narrow column first
 * (contact details, then its sections), then the main column; each column in
 * CV order.
 */
function SidebarPages({ cv, theme }: TemplateProps) {
  const styles = createSidebarStyles(theme)
  const columns = splitColumns(cv.sections)
  return (
    <Page size={theme.page.size} style={styles.layout.page}>
      <View fixed style={styles.layout.sidebarBackground} />
      <View style={styles.layout.columns}>
        <View style={styles.layout.sidebar}>
          <ContactBlock contact={cv.contactDetails} styles={styles.layout} />
          <SectionList
            sections={columns.sidebar}
            parts={createColumnParts(styles.sidebar, { listItemPerLine: true })}
            theme={theme}
          />
        </View>
        <View style={styles.layout.main}>
          <SectionList
            sections={columns.main}
            parts={createColumnParts(styles.main, { listItemPerLine: false })}
            theme={theme}
          />
        </View>
      </View>
    </Page>
  )
}

/** Two columns: contact details, skills and languages in a narrow column in the accent colour, with an optional photo. */
export const sidebarTemplate: Template = {
  id: 'sidebar',
  name: 'Sidebar',
  defaultFontPairId: 'inter',
  baseTokens: sidebarTokens,
  showsPhoto: true,
  Pages: SidebarPages,
}

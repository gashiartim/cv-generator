import { StyleSheet } from '@react-pdf/renderer'
import { sidebarPalette } from '~/render/templates/sidebar/colors'
import { GUTTER_FACTOR, MAIN_WIDTH, PHOTO_SIZE, SIDEBAR_WIDTH } from '~/render/templates/sidebar/tokens'
import type { Theme } from '~/render/theme/theme'

type ColumnColors = {
  text: string
  muted: string
  /** Section titles, links and bullet marks. */
  accent: string
  rule: string
}

/** The look of the section parts in one column. `stacked`: the date goes under the entry title (narrow column). */
function createColumnStyles(theme: Theme, colors: ColumnColors, stacked: boolean) {
  const { fonts, fontSizes, spacing } = theme
  return StyleSheet.create({
    sectionTitle: {
      marginTop: spacing.section,
      fontFamily: fonts.heading,
      fontWeight: 700,
      fontSize: fontSizes.sectionTitle,
      color: colors.accent,
      paddingBottom: 2.5,
      marginBottom: 5,
      borderBottomWidth: 0.75,
      borderBottomColor: colors.rule,
    },
    entryHeader: {
      marginTop: spacing.entry,
    },
    entryTitleRow: stacked ? { flexDirection: 'column' } : { flexDirection: 'row', justifyContent: 'space-between' },
    entryTitle: {
      flex: stacked ? undefined : 1,
      fontFamily: fonts.heading,
      fontWeight: 700,
      fontSize: fontSizes.entryTitle,
      color: colors.text,
    },
    entryDate: {
      marginLeft: stacked ? 0 : 8,
      fontSize: fontSizes.small,
      color: colors.muted,
    },
    entrySubtitle: {
      fontSize: fontSizes.body,
      color: colors.muted,
    },
    link: {
      color: colors.accent,
      textDecoration: 'none',
    },
    paragraph: {
      marginTop: 2,
      color: colors.text,
    },
    detail: {
      fontSize: fontSizes.small,
      color: colors.muted,
    },
    bulletList: {
      marginTop: 2,
    },
    bullet: {
      flexDirection: 'row',
      marginBottom: spacing.bullet,
    },
    bulletMark: {
      width: 9,
      color: colors.accent,
    },
    bulletText: {
      flex: 1,
      color: colors.text,
    },
    inlineList: {
      marginBottom: spacing.bullet * 2,
      color: colors.text,
    },
    inlineLabel: {
      fontWeight: 700,
    },
    /** One item of an unlabelled list in the narrow column, for example a language. */
    listItem: {
      marginBottom: spacing.bullet * 1.5,
      color: colors.text,
    },
  })
}

export type ColumnStyles = ReturnType<typeof createColumnStyles>

/**
 * The look of Sidebar: a narrow column in the accent colour (contact details,
 * skills, languages) next to a white main column. Tokens come from the theme
 * only; text colours are computed from the accent (`sidebarPalette`).
 */
export function createSidebarStyles(theme: Theme) {
  const { colors, fonts, fontSizes, spacing, page } = theme
  const palette = sidebarPalette(colors.accent)
  const sidebarPadding = page.marginHorizontal * 0.75
  const layout = StyleSheet.create({
    page: {
      paddingVertical: page.marginVertical,
      fontFamily: fonts.body,
      fontSize: fontSizes.body,
      lineHeight: spacing.lineHeight,
      color: colors.text,
      backgroundColor: '#ffffff',
    },
    /** The colour of the narrow column, drawn on every page. A shape with no text. */
    sidebarBackground: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      width: SIDEBAR_WIDTH,
      backgroundColor: palette.background,
    },
    columns: {
      flexDirection: 'row',
      // Each column is as tall as its own content, so a short column does not split with the long one.
      alignItems: 'flex-start',
    },
    sidebar: {
      width: SIDEBAR_WIDTH,
      // The same space as the top margin of the first title in the main column: the two columns start on one line.
      paddingTop: spacing.section,
      paddingHorizontal: sidebarPadding,
      color: palette.text,
    },
    main: {
      width: MAIN_WIDTH,
      // When the narrow column ends on an earlier page, the main column stays on the right.
      marginLeft: 'auto',
      paddingLeft: page.marginHorizontal * GUTTER_FACTOR,
      paddingRight: page.marginHorizontal,
    },
    photo: {
      width: PHOTO_SIZE,
      height: PHOTO_SIZE,
      borderRadius: PHOTO_SIZE / 2,
      objectFit: 'cover',
      marginBottom: spacing.section,
    },
    name: {
      fontFamily: fonts.heading,
      fontWeight: 700,
      fontSize: fontSizes.name,
      lineHeight: 1.15,
      color: palette.text,
    },
    headline: {
      fontFamily: fonts.heading,
      fontSize: fontSizes.headline,
      lineHeight: 1.3,
      color: palette.muted,
      marginTop: 3,
    },
    contactList: {
      marginTop: spacing.section * 0.8,
    },
    contactItem: {
      fontSize: fontSizes.small,
      color: palette.text,
      marginBottom: spacing.bullet * 2,
    },
    contactLink: {
      color: palette.text,
      textDecoration: 'none',
    },
  })
  return {
    layout,
    main: createColumnStyles(
      theme,
      { text: colors.text, muted: colors.muted, accent: palette.accentOnWhite, rule: colors.rule },
      false,
    ),
    sidebar: createColumnStyles(
      theme,
      { text: palette.text, muted: palette.muted, accent: palette.text, rule: palette.rule },
      true,
    ),
  }
}

export type SidebarStyles = ReturnType<typeof createSidebarStyles>

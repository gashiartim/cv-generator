import { StyleSheet } from '@react-pdf/renderer'
import type { Theme } from '~/render/theme/theme'

/** The look of Modern: one column, sans-serif, accent colour on titles. Tokens come from the theme only. */
export function createModernStyles(theme: Theme) {
  const { colors, fonts, fontSizes, spacing, page } = theme
  return StyleSheet.create({
    page: {
      paddingHorizontal: page.marginHorizontal,
      paddingVertical: page.marginVertical,
      fontFamily: fonts.body,
      fontSize: fontSizes.body,
      lineHeight: spacing.lineHeight,
      color: colors.text,
      backgroundColor: '#ffffff',
    },
    header: {
      marginBottom: spacing.section * 0.6,
    },
    name: {
      fontFamily: fonts.heading,
      fontWeight: 700,
      fontSize: fontSizes.name,
      lineHeight: 1.15,
    },
    headline: {
      fontFamily: fonts.heading,
      fontSize: fontSizes.headline,
      color: colors.accent,
      marginTop: 2,
    },
    contactLine: {
      fontSize: fontSizes.small,
      color: colors.muted,
      marginTop: 6,
    },
    contactLink: {
      color: colors.muted,
      textDecoration: 'none',
    },
    section: {
      marginTop: spacing.section,
    },
    sectionTitle: {
      fontFamily: fonts.heading,
      fontWeight: 700,
      fontSize: fontSizes.sectionTitle,
      color: colors.accent,
      paddingBottom: 2,
      marginBottom: spacing.entry * 0.6,
      borderBottomWidth: 0.75,
      borderBottomColor: colors.rule,
    },
    entry: {
      marginBottom: spacing.entry,
    },
    entryTitleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    entryTitle: {
      flex: 1,
      fontFamily: fonts.heading,
      fontWeight: 700,
      fontSize: fontSizes.entryTitle,
    },
    entryDate: {
      marginLeft: 8,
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
      width: 10,
      color: colors.accent,
    },
    bulletText: {
      flex: 1,
    },
    inlineList: {
      marginBottom: spacing.bullet * 2,
    },
    inlineLabel: {
      fontWeight: 700,
    },
  })
}

export type ModernStyles = ReturnType<typeof createModernStyles>

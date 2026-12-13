import { StyleSheet } from '@react-pdf/renderer'
import type { Theme } from '~/render/theme/theme'

/**
 * The look of Classic: one column, serif, a centred header, section titles in
 * bold with a hairline rule, dates on the right. Tokens come from the theme only.
 */
export function createClassicStyles(theme: Theme) {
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
      alignItems: 'center',
      paddingBottom: spacing.section * 0.5,
      borderBottomWidth: 1.25,
      borderBottomColor: colors.accent,
    },
    name: {
      fontFamily: fonts.heading,
      fontWeight: 700,
      fontSize: fontSizes.name,
      lineHeight: 1.15,
      textAlign: 'center',
    },
    headline: {
      fontFamily: fonts.heading,
      fontStyle: 'italic',
      fontSize: fontSizes.headline,
      color: colors.muted,
      marginTop: 3,
      textAlign: 'center',
    },
    contactLine: {
      fontSize: fontSizes.small,
      color: colors.muted,
      marginTop: 6,
      textAlign: 'center',
    },
    contactLink: {
      color: colors.muted,
      textDecoration: 'none',
    },
    sectionTitle: {
      marginTop: spacing.section,
      marginBottom: spacing.entry * 0.35,
      paddingBottom: 2,
      fontFamily: fonts.heading,
      fontWeight: 700,
      fontSize: fontSizes.sectionTitle,
      color: colors.accent,
      borderBottomWidth: 0.5,
      borderBottomColor: colors.rule,
    },
    entryHeader: {
      marginTop: spacing.entry,
    },
    entryRow: {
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
      marginLeft: 12,
      fontSize: fontSizes.body,
    },
    entrySubtitle: {
      flex: 1,
      fontStyle: 'italic',
    },
    entryLocation: {
      marginLeft: 12,
      fontStyle: 'italic',
      color: colors.muted,
    },
    link: {
      color: colors.accent,
      textDecoration: 'underline',
    },
    paragraph: {
      marginTop: 2,
    },
    detail: {
      fontSize: fontSizes.small,
      fontStyle: 'italic',
      color: colors.muted,
    },
    bulletList: {
      marginTop: 2,
    },
    bullet: {
      flexDirection: 'row',
      marginBottom: spacing.bullet,
      paddingLeft: 6,
    },
    bulletMark: {
      width: 11,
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

export type ClassicStyles = ReturnType<typeof createClassicStyles>

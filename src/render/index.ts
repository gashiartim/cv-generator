/**
 * The render module (CV → PDF), the part that has no PDF library in it. Safe to
 * import anywhere. The react-pdf parts load with `import('~/render/browser')`.
 */
export type { CVRenderer, PdfBytes } from '~/render/renderer'
export { cvFileName } from '~/render/file-name'
// Look-independent text that the editor shows too (no PDF library in them)
export { linkText } from '~/render/format/links'
export { formatDateRange } from '~/render/format/dates'
// Style options and template list for the editor (no PDF library in them)
export { createLazyTemplateCatalog, type TemplateCatalog, type TemplateSummary } from '~/render/template-catalog'
export { fontPairs, TEMPLATE_DEFAULT_FONT_PAIR, type FontPair } from '~/render/fonts/font-pairs'
export { fontFamilies, type FontFace, type FontFamily } from '~/render/fonts/font-families'
export { fontFileUrl } from '~/render/fonts/font-files'
export { accentPresets, type AccentPreset } from '~/render/theme/accent-presets'
export { contrastRatio, isHexColor, MIN_TEXT_CONTRAST, PAGE_COLOR, readableShade } from '~/render/theme/contrast'

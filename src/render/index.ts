/**
 * The render module (CV → PDF), the part that has no PDF library in it. Safe to
 * import anywhere. The react-pdf parts load with `import('~/render/browser')`.
 */
export type { CVRenderer, PdfBytes } from '~/render/renderer'
export { cvFileName } from '~/render/file-name'
// Look-independent text that the editor shows too (no PDF library in them)
export { linkText } from '~/render/format/links'
export { formatDateRange } from '~/render/format/dates'

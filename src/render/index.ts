/**
 * The render module (CV → PDF), the part that has no PDF library in it. Safe to
 * import anywhere. The react-pdf parts load with `import('~/render/browser')`.
 */
export type { CVRenderer, PdfBytes } from '~/render/renderer'
export { cvFileName } from '~/render/file-name'

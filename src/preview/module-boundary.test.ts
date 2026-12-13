import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { importOf, importOutside, moduleFiles, offenders, SRC, srcFolders, staticFrom } from '~/testing/module-files'

/** The Preview draws the PDF of the render module: it imports the CV model, the render module and the shared UI. */
const ALLOWED = ['preview', 'cv', 'render', 'ui']

const read = (path: string) => readFileSync(join(SRC, path), 'utf8')

describe('preview module boundary', () => {
  const files = moduleFiles('preview')
  const outside = importOutside(ALLOWED)

  it('has source files', () => {
    expect(files.map(({ file }) => file)).toEqual(expect.arrayContaining(['preview/index.ts', 'preview/pdfjs-reader.ts']))
  })

  it('the pattern finds a forbidden import', () => {
    expect(outside.test("import type { CVRepository } from '~/storage'")).toBe(true)
    expect(outside.test("import { a } from '../editor'", 'preview/a.ts')).toBe(true)
    expect(outside.test("const r = await import('~/render/browser')")).toBe(false)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })
})

describe('the PDF libraries stay behind interfaces and dynamic imports', () => {
  const files = moduleFiles('preview')

  it('only the pdf.js reader imports pdf.js', () => {
    expect(offenders(files, /['"]pdfjs-dist/, (file) => file === 'preview/pdfjs-reader.ts')).toEqual([])
  })

  it('the Preview does not import react-pdf or, statically, the react-pdf parts of the render module', () => {
    const reactPdfPart = staticFrom('~/render/(?!(index|renderer|file-name)[\'"])')
    expect(reactPdfPart.test("import { createBrowserRenderer } from '~/render/browser'")).toBe(true)
    expect(reactPdfPart.test("const r = await import('~/render/browser')")).toBe(false)
    expect(offenders(files, /@react-pdf/)).toEqual([])
    expect(offenders(files, reactPdfPart)).toEqual([])
  })

  it('the light render API has no react-pdf in it', () => {
    for (const file of ['index.ts', 'renderer.ts', 'file-name.ts', 'format/links.ts', 'format/dates.ts']) {
      expect(read(join('render', file))).not.toMatch(/@react-pdf|render-cv|templates\//)
    }
  })

  it('routes load the PDF libraries only through the browser adapters', () => {
    const routes = moduleFiles('routes').filter(({ file }) => !file.endsWith('routeTree.gen.ts'))
    expect(offenders(routes, staticFrom('(@react-pdf|pdfjs-dist|~/render/browser|~/preview/pdfjs-reader)'))).toEqual([])
  })

  it('the Preview entry point has no static import of a PDF library', () => {
    expect(read('preview/index.ts')).not.toMatch(/@react-pdf|pdfjs-dist|pdfjs-reader|~\/render\/browser/)
  })
})

describe('other modules use the Preview and render modules only through their entry points', () => {
  const deepImport = importOf('~/(render|preview)/')
  const folders = srcFolders().filter((dir) => !['render', 'preview', 'routes'].includes(dir))

  it('the pattern finds an import, a re-export, a dynamic and a relative import', () => {
    expect(deepImport.test("import { a } from '~/render/format/links'")).toBe(true)
    expect(deepImport.test("export { linkText } from '~/render/format/links'")).toBe(true)
    expect(deepImport.test("await import('~/preview/pdfjs-reader')")).toBe(true)
    expect(deepImport.test("import { a } from '../render/format/links'", 'editor/a.ts')).toBe(true)
    expect(deepImport.test("import { a } from '~/render'")).toBe(false)
  })

  it.each(folders)('src/%s imports ~/render and ~/preview, not their files', (dir) => {
    expect(offenders(moduleFiles(dir), deepImport)).toEqual([])
  })
})

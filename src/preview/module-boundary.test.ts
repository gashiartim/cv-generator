import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = join(import.meta.dirname, '..')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const path = join(dir, item.name)
    if (item.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(item.name) && !item.name.includes('.test.') ? [path] : []
  })
}

const read = (path: string) => readFileSync(path, 'utf8')

/** A static import (not a dynamic `import()`) of a module that matches the pattern. */
const staticImport = (pattern: string) => new RegExp(`^\\s*import\\s[^(]*?from\\s+['"]${pattern}`, 'm')

describe('the PDF libraries stay behind interfaces and dynamic imports', () => {
  const previewFiles = sourceFiles(join(SRC, 'preview'))

  it('only the pdf.js reader imports pdf.js', () => {
    const offenders = previewFiles.filter(
      (file) => !file.endsWith('pdfjs-reader.ts') && /['"]pdfjs-dist/.test(read(file)),
    )
    expect(offenders).toEqual([])
  })

  it('the Preview does not import react-pdf or the react-pdf parts of the render module', () => {
    const offenders = previewFiles.filter(
      (file) => /@react-pdf/.test(read(file)) || staticImport('~/render/(?!index|renderer|file-name)').test(read(file)),
    )
    expect(offenders).toEqual([])
  })

  it('the light render API has no react-pdf in it', () => {
    for (const file of ['index.ts', 'renderer.ts', 'file-name.ts', 'format/links.ts', 'format/dates.ts']) {
      expect(read(join(SRC, 'render', file))).not.toMatch(/@react-pdf|render-cv|templates\//)
    }
  })

  it('routes load the PDF libraries only through the browser adapters', () => {
    const routes = sourceFiles(join(SRC, 'routes')).filter((file) => !file.endsWith('routeTree.gen.ts'))
    const offenders = routes.filter(
      (file) => staticImport('(@react-pdf|pdfjs-dist|~/render/browser|~/preview/pdfjs-reader)').test(read(file)),
    )
    expect(offenders).toEqual([])
  })
})

describe('other modules use the Preview and render modules only through their entry points', () => {
  const deepImport = staticImport('~/(render|preview)/')

  it.each(['editor', 'app'])('src/%s imports ~/render and ~/preview, not their files', (dir) => {
    const offenders = sourceFiles(join(SRC, dir)).filter((file) => deepImport.test(read(file)))
    expect(offenders).toEqual([])
  })

  it('the Preview entry point has no static import of a PDF library', () => {
    const entry = read(join(SRC, 'preview', 'index.ts'))
    expect(entry).not.toMatch(/@react-pdf|pdfjs-dist|pdfjs-reader|~\/render\/browser/)
  })
})

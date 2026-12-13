import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders, staticFrom } from '~/testing/module-files'

/**
 * The landing page is static and fast: it imports only the CV model (types
 * of the template previews) and itself. No PDF library, no storage, no app
 * services, no other screen.
 */
const ALLOWED = ['cv', 'landing']

describe('landing module boundary (src/landing)', () => {
  const files = moduleFiles('landing')
  const outside = importOutside(ALLOWED)
  const pdfLibrary = staticFrom(`(@react-pdf/|pdfjs-dist)`)

  it('has source files', () => {
    expect(files.map(({ file }) => file)).toEqual(expect.arrayContaining(['landing/index.ts', 'landing/LandingPage.tsx']))
  })

  it('the patterns find a forbidden import', () => {
    expect(outside.test("import { useRepositoryServices } from '~/app/app-services'")).toBe(true)
    expect(outside.test("import { CVPreview } from '~/preview'")).toBe(true)
    expect(outside.test("import type { CV } from '~/cv'")).toBe(false)
    expect(pdfLibrary.test("import { Document } from '@react-pdf/renderer'")).toBe(true)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })

  it('loads no PDF library', () => {
    expect(offenders(files, pdfLibrary)).toEqual([])
  })
})

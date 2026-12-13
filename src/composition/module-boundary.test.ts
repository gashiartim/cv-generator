import { describe, expect, it } from 'vitest'
import { importOf, importOutside, moduleFiles, offenders } from '~/testing/module-files'

/**
 * The composition place puts feature modules into the extension points of
 * the screens. It takes only the extension types from the screens.
 */
const ALLOWED = ['backup', 'cv-list', 'editor']

describe('composition module boundary (src/composition)', () => {
  const files = moduleFiles('composition')
  const outside = importOutside(ALLOWED)
  const screenValue = importOf(`~/(cv-list|editor)['"/]`, { types: false })

  it('the patterns find a forbidden import', () => {
    expect(outside.test("import { createBrowserServices } from '~/app/browser-services'")).toBe(true)
    expect(screenValue.test("import { CVListScreen } from '~/cv-list'")).toBe(true)
    expect(screenValue.test("const editor = await import('~/editor')")).toBe(true)
    expect(screenValue.test("import type { HeaderAction } from '~/editor'")).toBe(false)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })

  it('imports only types from the screens', () => {
    expect(offenders(files, screenValue)).toEqual([])
  })
})

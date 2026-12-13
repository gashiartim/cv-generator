import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders, staticFrom } from '~/testing/module-files'

/**
 * The composition place puts feature modules into the extension points of
 * the screens. It takes only the extension types from the screens.
 */
const ALLOWED = ['backup', 'cv-list', 'editor']

describe('composition module boundary (src/composition)', () => {
  const files = moduleFiles('composition')
  const outside = importOutside(ALLOWED)
  const screenValue = staticFrom(`~/(cv-list|editor)['"/]`)
  const screenType = /^\s*import\s+type\s[^(;]*?from\s+['"]~\/(cv-list|editor)['"/]/gm

  it('the patterns find a forbidden import', () => {
    expect(outside.test("import { createBrowserServices } from '~/app/browser-services'")).toBe(true)
    expect(screenValue.test("import { CVListScreen } from '~/cv-list'")).toBe(true)
    expect("import type { HeaderAction } from '~/editor'".replace(screenType, '')).toBe('')
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })

  it('imports only types from the screens', () => {
    const withoutTypeImports = files.map(({ file, text }) => ({ file, text: text.replace(screenType, '') }))
    expect(offenders(withoutTypeImports, screenValue)).toEqual([])
  })
})

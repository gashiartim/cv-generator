import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders } from '~/testing/module-files'

/** The render module turns a CV into a PDF: it imports only the CV model. */
const ALLOWED = ['render', 'cv']

describe('render module boundary', () => {
  const files = moduleFiles('render')
  const outside = importOutside(ALLOWED)

  it('has source files', () => {
    expect(files.map(({ file }) => file)).toEqual(expect.arrayContaining(['render/index.ts', 'render/render-cv.tsx']))
  })

  it('the pattern finds a forbidden import', () => {
    expect(outside.test("import { StatusMessage } from '~/ui/StatusMessage'")).toBe(true)
    expect(outside.test("import type { CVRepository } from '~/storage'")).toBe(true)
    expect(outside.test("const preview = await import('~/preview')")).toBe(true)
    expect(outside.test("import { a } from '../../backup'", 'render/format/a.ts')).toBe(true)
    expect(outside.test("import type { CV } from '~/cv'")).toBe(false)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })
})

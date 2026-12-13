import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders } from '~/testing/module-files'

/** The example CVs are data: they import only the CV model. */
const ALLOWED = ['examples', 'cv']

describe('examples module boundary (src/examples)', () => {
  const files = moduleFiles('examples')
  const outside = importOutside(ALLOWED)

  it('has source files', () => {
    expect(files.map(({ file }) => file)).toEqual(expect.arrayContaining(['examples/example-cv.ts']))
  })

  it('the pattern finds a forbidden import', () => {
    expect(outside.test("import { linkText } from '~/render'")).toBe(true)
    expect(outside.test("import { createCV } from '~/cv'")).toBe(false)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })
})

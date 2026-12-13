import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders } from '~/testing/module-files'

/** The site parts (header, route focus, error pages) use only the shared UI. */
const ALLOWED = ['components', 'ui']

describe('components module boundary (src/components)', () => {
  const files = moduleFiles('components')
  const outside = importOutside(ALLOWED)

  it('has source files', () => {
    expect(files.map(({ file }) => file)).toEqual(expect.arrayContaining(['components/RouteFocus.tsx']))
  })

  it('the pattern finds a forbidden import', () => {
    expect(outside.test("import { OpenCV } from '~/editor'")).toBe(true)
    expect(outside.test("import { useRepositoryServices } from '~/app/app-services'")).toBe(true)
    expect(outside.test("import { StatusMessage } from '~/ui/StatusMessage'")).toBe(false)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })
})

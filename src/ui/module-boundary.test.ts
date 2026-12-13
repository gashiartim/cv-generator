import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders } from '~/testing/module-files'

/** The shared UI is below every screen: it imports only the neutral session ports. */
const ALLOWED = ['ui', 'session-ports']

describe('shared UI module boundary (src/ui)', () => {
  const files = moduleFiles('ui')
  const outside = importOutside(ALLOWED)

  it('has source files', () => {
    expect(files.length).toBeGreaterThan(3)
  })

  it('the pattern finds a forbidden import', () => {
    expect(outside.test("import { useEditCV } from '~/editor'")).toBe(true)
    expect(outside.test("import { useRepositoryServices } from '~/app/app-services'")).toBe(true)
    expect(outside.test("import type { CVRepository } from '~/storage'")).toBe(true)
    expect(outside.test("import { CVListScreen } from '../cv-list'", 'ui/a.ts')).toBe(true)
    expect(outside.test("import type { Timers } from '~/session-ports'")).toBe(false)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })
})

import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders } from '~/testing/module-files'

/**
 * The app edge builds the services from the modules below it. It never imports
 * the editor (or another screen module): the editor imports the app, and the
 * ports that both need are in neutral modules (`~/session-ports`, `~/photo-port`).
 */
const ALLOWED = ['app', 'cv', 'photo-port', 'preview', 'render', 'session-ports', 'storage', 'ui']

describe('app edge module boundary (src/app)', () => {
  // The test services are part of the edge too.
  const files = [...moduleFiles('app'), ...moduleFiles('app/testing')]
  const otherModule = importOutside(ALLOWED)

  it('has the services and the test services', () => {
    expect(files.map(({ file }) => file)).toEqual(
      expect.arrayContaining(['app/app-services.tsx', 'app/testing/test-services.ts']),
    )
  })

  it('the pattern finds an import of the editor', () => {
    expect(otherModule.test("import type { X } from '~/editor/contact/photo/photo-codec'")).toBe(true)
    expect(otherModule.test("import { CVListScreen } from '~/cv-list'")).toBe(true)
    expect(otherModule.test("const editor = await import('~/editor')")).toBe(true)
    expect(otherModule.test("import { a } from '../editor/x'", 'app/a.ts')).toBe(true)
    expect(otherModule.test("import type { PhotoCodec } from '~/photo-port'")).toBe(false)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, otherModule)).toEqual([])
  })
})

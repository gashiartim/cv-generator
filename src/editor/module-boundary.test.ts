import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders } from '~/testing/module-files'

/**
 * What the editor may import. Features (for example `~/backup`) come in
 * through the header extension point (`HeaderActionsProvider`), never by an
 * import; the app edge only through its services (`~/app/app-services`).
 */
const ALLOWED = [
  'app/app-services',
  'cv',
  'editor',
  'examples',
  'hints',
  'photo-port',
  'preview',
  'render',
  'session-ports',
  'storage',
  'ui',
]

describe('editor module boundary', () => {
  const files = moduleFiles('editor')
  const outside = importOutside(ALLOWED)

  it('has source files', () => {
    expect(files.length).toBeGreaterThan(20)
  })

  it('the pattern finds a forbidden import', () => {
    expect(outside.test("import { useExportBackup } from '~/backup'")).toBe(true)
    expect(outside.test("import { CVListScreen } from '~/cv-list'")).toBe(true)
    expect(outside.test("import { AppFeedback } from '~/app/AppFeedback'")).toBe(true)
    expect(outside.test("export { x } from '~/app/browser-services'")).toBe(true)
    expect(outside.test("import { useRepositoryServices } from '~/app/app-services'")).toBe(false)
    expect(outside.test("import { addEntry } from '~/cv'")).toBe(false)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')} (no feature module, no other screen, the app edge only through its services)`, () => {
    expect(offenders(files, outside)).toEqual([])
  })

  it('uses no global for lifecycle, storage, channels, timers or the clock (they come from the services)', () => {
    const globals =
      /\b(window\.addEventListener|document\.addEventListener|BroadcastChannel|setTimeout|setInterval|Date\.now|localStorage|indexedDB|navigator\.storage)\b|new Date\(\)/
    expect(globals.test('timers.setTimeout(save, 800)')).toBe(true)
    // `timers.setTimeout` is the injected service, not the global.
    const globalUse = new RegExp(`(?<![.\\w])(${globals.source})`)
    expect(globalUse.test('timers.setTimeout(save, 800)')).toBe(false)
    expect(globalUse.test('setTimeout(save, 800)')).toBe(true)
    expect(offenders(files, globalUse)).toEqual([])
  })
})

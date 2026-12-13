import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders, staticFrom } from '~/testing/module-files'

/**
 * What the Backup module may import. It knows no screen (`~/editor`,
 * `~/cv-list`): its components fit the extension points by shape, and
 * `~/composition` puts them there. The app edge only through its services.
 */
const ALLOWED = ['app/app-services', 'backup', 'cv', 'storage', 'ui']

/** The pure part (outside `ui/`): no React, no app services, no shared UI. */
const PURE_ALLOWED = ['backup', 'cv', 'storage']

const BROWSER_GLOBAL = /(?<![.\w])(window|document|navigator|localStorage|indexedDB|URL\.createObjectURL|FileReader)\b/

describe('Backup module boundary (src/backup)', () => {
  const files = moduleFiles('backup')
  const pure = files.filter(({ file }) => !file.startsWith('backup/ui/'))
  const outside = importOutside(ALLOWED)
  const outsidePure = importOutside(PURE_ALLOWED)
  const react = staticFrom(`(react|react-dom|lucide-react)['"/]`)

  it('has the pure part and the UI', () => {
    expect(pure.length).toBeGreaterThan(5)
    expect(files.length).toBeGreaterThan(pure.length)
  })

  it('the patterns find a forbidden import or global', () => {
    expect(outside.test("import { CVListScreen } from '~/cv-list'")).toBe(true)
    expect(outside.test("import type { HeaderActionProps } from '~/editor'")).toBe(true)
    expect(outside.test("import { downloadBlob } from '~/app/browser-download'")).toBe(true)
    expect(outside.test("import { storeNewCV } from '~/storage'")).toBe(false)
    expect(outsidePure.test("import { useAnnounce } from '~/ui/announcer'")).toBe(true)
    expect(react.test("import { useState } from 'react'")).toBe(true)
    expect(BROWSER_GLOBAL.test('document.createElement("a")')).toBe(true)
    expect(BROWSER_GLOBAL.test('file.text()')).toBe(false)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })

  it('the files outside ui/ are pure: no React, no app services, no shared UI, no browser global', () => {
    expect(offenders(pure, outsidePure)).toEqual([])
    expect(offenders(pure, react)).toEqual([])
    expect(offenders(pure, BROWSER_GLOBAL)).toEqual([])
  })
})

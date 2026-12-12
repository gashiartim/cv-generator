import { describe, expect, it } from 'vitest'
import { moduleFiles, offenders, staticFrom } from '~/testing/module-files'

describe('photo port module boundary (src/photo-port)', () => {
  // The test fake is part of the module too.
  const files = [...moduleFiles('photo-port'), ...moduleFiles('photo-port/testing')]

  it('has the port and the fake', () => {
    expect(files.map(({ file }) => file)).toEqual(
      expect.arrayContaining(['photo-port/photo-codec.ts', 'photo-port/testing/fake-photo-codec.ts']),
    )
  })

  it('imports nothing outside src/photo-port (no editor, app edge, UI or React)', () => {
    expect(staticFrom('(?!~/photo-port/)').test("import type { CV } from '~/editor/x'")).toBe(true)
    expect(offenders(files, staticFrom('(?!~/photo-port/)'))).toEqual([])
  })

  it('uses no browser global', () => {
    expect(offenders(files, /\b(window|document|createImageBitmap|OffscreenCanvas|localStorage|indexedDB|navigator)\b/)).toEqual([])
  })
})

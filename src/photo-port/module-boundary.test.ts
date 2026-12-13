import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders, staticFrom } from '~/testing/module-files'

/** The photo port: nothing outside itself (no editor, app edge, UI or React), no browser global. */
const ALLOWED = ['photo-port']

describe('photo port module boundary (src/photo-port)', () => {
  // The test fake is part of the module too.
  const files = [...moduleFiles('photo-port'), ...moduleFiles('photo-port/testing')]
  const outside = importOutside(ALLOWED)
  const react = staticFrom(`react(-dom)?['"/]`)
  const browserGlobal = /\b(window|document|createImageBitmap|OffscreenCanvas|localStorage|indexedDB|navigator)\b/

  it('has the port and the fake', () => {
    expect(files.map(({ file }) => file)).toEqual(
      expect.arrayContaining(['photo-port/photo-codec.ts', 'photo-port/testing/fake-photo-codec.ts']),
    )
  })

  it('the patterns find a forbidden import or global', () => {
    expect(outside.test("import type { X } from '~/editor/x'")).toBe(true)
    expect(outside.test("import type { CV } from '~/cv'")).toBe(true)
    expect(outside.test("import type { PhotoCodec } from '../photo-codec'", 'photo-port/testing/a.ts')).toBe(false)
    expect(browserGlobal.test('createImageBitmap(file)')).toBe(true)
  })

  it('imports nothing outside src/photo-port', () => {
    expect(offenders(files, outside)).toEqual([])
    expect(offenders(files, react)).toEqual([])
  })

  it('uses no browser global', () => {
    expect(offenders(files, browserGlobal)).toEqual([])
  })
})

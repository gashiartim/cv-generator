import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders, staticFrom } from '~/testing/module-files'

/** The neutral ports of the app edge and the editor: nothing outside itself, no React, no browser global. */
const ALLOWED = ['session-ports']

describe('session ports module boundary (src/session-ports)', () => {
  const files = moduleFiles('session-ports')
  const outside = importOutside(ALLOWED)
  const react = staticFrom(`react(-dom)?['"/]`)
  const browserGlobal = /\b(window|document|BroadcastChannel|localStorage|indexedDB|navigator)\b/

  it('has source files', () => {
    expect(files.map(({ file }) => file)).toEqual(expect.arrayContaining(['session-ports/index.ts']))
  })

  it('the patterns find a forbidden import or global', () => {
    expect(outside.test("import type { CV } from '~/cv'")).toBe(true)
    expect(outside.test("import { x } from '~/app/app-services'")).toBe(true)
    expect(outside.test("import { a } from './ports'", 'session-ports/a.ts')).toBe(false)
    expect(react.test("import { useState } from 'react'")).toBe(true)
    expect(browserGlobal.test('new BroadcastChannel(name)')).toBe(true)
  })

  it('imports nothing outside src/session-ports', () => {
    expect(offenders(files, outside)).toEqual([])
  })

  it('does not depend on React and uses no browser global', () => {
    expect(offenders(files, react)).toEqual([])
    expect(offenders(files, browserGlobal)).toEqual([])
  })
})

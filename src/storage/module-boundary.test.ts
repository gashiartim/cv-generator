import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders, staticFrom } from '~/testing/module-files'

/** Storage imports only the CV model. No React, no PDF library; browser globals only at the edge. */
const ALLOWED = ['storage', 'cv']

describe('storage module boundary', () => {
  const files = moduleFiles('storage')
  const outside = importOutside(ALLOWED)
  const library = staticFrom(`(react(-dom)?|@react-pdf/[^'"]*)['"/]`)
  const browserGlobal = /\b(localStorage|indexedDB|navigator|window)\b/
  const indexedDBCode = /\bIDB[A-Z]\w*/
  const indexedDBFolder = staticFrom('~/storage/indexeddb/')

  it('has source files', () => {
    expect(files.length).toBeGreaterThan(5)
  })

  it('the patterns find a forbidden import or global', () => {
    expect(outside.test("import { StatusMessage } from '~/ui/StatusMessage'")).toBe(true)
    expect(outside.test("import { x } from '~/app/app-services'")).toBe(true)
    expect(outside.test("import { a } from '../../editor'", 'storage/indexeddb/a.ts')).toBe(true)
    expect(outside.test("import { migrateCV } from '~/cv'")).toBe(false)
    expect(library.test("import { useState } from 'react'")).toBe(true)
    expect(browserGlobal.test('openCVDatabase(indexedDB)')).toBe(true)
    expect(indexedDBFolder.test("import { a } from './indexeddb/cv-database'", 'storage/a.ts')).toBe(true)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })

  it('does not depend on React or the PDF library', () => {
    expect(offenders(files, library)).toEqual([])
  })

  it('uses the browser globals only at the edge (browser-storage.ts)', () => {
    expect(offenders(files, browserGlobal, (file) => file === 'storage/browser-storage.ts')).toEqual([])
  })

  it('has IndexedDB code only in indexeddb/ and the edge', () => {
    const allowed = (file: string) =>
      file.startsWith('storage/indexeddb/') || file === 'storage/browser-storage.ts' || file === 'storage/index.ts'
    expect(offenders(files, indexedDBCode, allowed)).toEqual([])
    expect(offenders(files, indexedDBFolder, allowed)).toEqual([])
  })
})

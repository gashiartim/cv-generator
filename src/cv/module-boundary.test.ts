import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders, staticFrom } from '~/testing/module-files'

/** The CV model is pure TypeScript: nothing outside itself, no React, no PDF library, no browser global. */
const ALLOWED = ['cv']

const FORBIDDEN = [
  { name: 'React', check: staticFrom(`react(-dom)?['"/]`) },
  { name: 'the PDF library', check: /@react-pdf|pdfjs-dist/ },
  { name: 'TanStack', check: /@tanstack\// },
  { name: 'localStorage', check: /\blocalStorage\s*[.[]/ },
  { name: 'IndexedDB', check: /\bindexedDB\s*[.[]/ },
  { name: 'window', check: /\bwindow\./ },
]

describe('migration steps are frozen snapshots', () => {
  const steps = moduleFiles('cv/migrations').filter(({ file }) => /v\d+-to-v\d+\.ts$/.test(file))
  const currentModel = staticFrom('~/cv/(model|sections|operations)/')

  it('has steps', () => {
    expect(steps.length).toBeGreaterThan(0)
  })

  it('the pattern finds an import of the current model, also a relative one', () => {
    expect(currentModel.test("import type { CV } from '~/cv/model/cv'")).toBe(true)
    expect(currentModel.test("import { a } from '../sections/registry'", 'cv/migrations/v9-to-v10.ts')).toBe(true)
    expect(currentModel.test("import type { V3 } from './v3-shape'", 'cv/migrations/v3-to-v4.ts')).toBe(false)
  })

  it('imports nothing from the current model or the section types', () => {
    expect(offenders(steps, currentModel)).toEqual([])
  })
})

describe('operations get ids by injection', () => {
  it('no operation imports the default id factory', () => {
    const operations = moduleFiles('cv/operations')
    expect(operations.length).toBeGreaterThan(0)
    expect(offenders(operations, /\bcreateId\b/)).toEqual([])
  })
})

describe('CV model module boundary', () => {
  // The test helpers are part of the module too.
  const files = [...moduleFiles('cv'), ...moduleFiles('cv/testing')]
  const outside = importOutside(ALLOWED)

  it('has source files', () => {
    expect(files.length).toBeGreaterThan(10)
  })

  it('the patterns find a forbidden import or global', () => {
    expect(outside.test("import { linkText } from '~/render'")).toBe(true)
    expect(outside.test("import { a } from '../../storage'", 'cv/model/a.ts')).toBe(true)
    expect(outside.test("import type { CV } from '~/cv/model/cv'")).toBe(false)
    expect(FORBIDDEN[0]!.check.test("import { useState } from 'react'")).toBe(true)
  })

  it('imports nothing outside src/cv', () => {
    expect(offenders(files, outside)).toEqual([])
  })

  it.each(FORBIDDEN)('does not depend on $name', ({ check }) => {
    expect(offenders(files, check)).toEqual([])
  })
})

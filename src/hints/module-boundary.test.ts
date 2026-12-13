import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders, staticFrom } from '~/testing/module-files'

/** Hints are pure: they import only the CV model (through `~/cv`), no React, no browser, no time. */
const ALLOWED = ['hints', 'cv']

const FORBIDDEN = [
  { name: 'React', check: staticFrom(`react(-dom)?['"/]`) },
  { name: 'TanStack', check: /@tanstack\// },
  { name: 'the PDF library', check: /@react-pdf|pdfjs-dist/ },
  { name: 'localStorage', check: /\blocalStorage\b/ },
  { name: 'IndexedDB', check: /\bindexedDB\b/ },
  { name: 'window, document or navigator', check: /\b(window|document|navigator)\./ },
  { name: 'time or timers', check: /\bDate\b|\bsetTimeout\b|\bsetInterval\b/ },
  { name: 'a file inside the CV model', check: staticFrom('~/cv/') },
]

describe('hints module boundary', () => {
  const files = moduleFiles('hints')
  const outside = importOutside(ALLOWED)

  it('has source files', () => {
    expect(files.length).toBeGreaterThan(8)
  })

  it('the patterns find a forbidden import', () => {
    expect(outside.test("import { useEditCV } from '~/editor'")).toBe(true)
    expect(outside.test("import { a } from '../../render'", 'hints/rules/a.ts')).toBe(true)
    expect(outside.test("import { isRichTextEmpty } from '~/cv'")).toBe(false)
    expect(FORBIDDEN.at(-1)!.check.test("import type { CV } from '~/cv/model/cv'")).toBe(true)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })

  it.each(FORBIDDEN)('does not depend on $name', ({ check }) => {
    expect(offenders(files, check)).toEqual([])
  })

  it('the runner and the hint finder import no rule', () => {
    const rule = staticFrom('~/hints/rules/')
    const core = files.filter(({ file }) => ['hints/run-hint-rules.ts', 'hints/find-hints.ts'].includes(file))
    expect(core).toHaveLength(2)
    expect(offenders(core, rule)).toEqual([])
  })
})

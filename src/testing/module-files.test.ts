import { describe, expect, it } from 'vitest'
import { importOf, importOutside, importsIn, offenders, staticFrom, withoutComments } from '~/testing/module-files'

describe('withoutComments', () => {
  it('removes block and line comments, and keeps a URL', () => {
    expect(withoutComments("/** indexedDB */ a // localStorage\nb 'https://x.org'")).toBe(" a \nb 'https://x.org'")
  })
})

describe('importsIn sees every import form', () => {
  it.each([
    ["import { a } from '~/cv'", { specifier: '~/cv', form: 'static', typeOnly: false }],
    ["import type { A } from '~/cv'", { specifier: '~/cv', form: 'static', typeOnly: true }],
    ["import X, { type Y } from '~/cv'", { specifier: '~/cv', form: 'static', typeOnly: false }],
    ["import * as all from '~/cv'", { specifier: '~/cv', form: 'static', typeOnly: false }],
    ["import {\n  a,\n  b,\n} from '~/cv'", { specifier: '~/cv', form: 'static', typeOnly: false }],
    ["export { a } from '~/cv'", { specifier: '~/cv', form: 'static', typeOnly: false }],
    ["export * from '~/cv'", { specifier: '~/cv', form: 'static', typeOnly: false }],
    ["export type { A } from '~/cv'", { specifier: '~/cv', form: 'static', typeOnly: true }],
    ["import '~/styles/app.css'", { specifier: '~/styles/app.css', form: 'static', typeOnly: false }],
    ["const m = await import('~/backup')", { specifier: '~/backup', form: 'dynamic', typeOnly: false }],
    ["type T = import('~/editor').HeaderAction", { specifier: '~/editor', form: 'dynamic', typeOnly: false }],
    ['import x from "react"', { specifier: 'react', form: 'static', typeOnly: false }],
  ])('%s', (code, expected) => {
    expect(importsIn(code)).toEqual([expected])
  })

  it('resolves a relative path to its module', () => {
    expect(importsIn("import { a } from '../../backup/ui/EditorBackupButton'", 'editor/shell/header.ts')).toEqual([
      { specifier: '~/backup/ui/EditorBackupButton', form: 'static', typeOnly: false },
    ])
    expect(importsIn("import { a } from './b'", 'editor/shell/a.ts')[0]?.specifier).toBe('~/editor/shell/b')
    expect(importsIn("import('../x')", 'router.tsx')[0]?.specifier).toBe('~/../x')
  })

  it('does not take a type alias before an import as a type import', () => {
    expect(importsIn("export type A = B\nimport { c } from '~/cv'")).toEqual([
      { specifier: '~/cv', form: 'static', typeOnly: false },
    ])
  })

  it('finds nothing in code with no import', () => {
    expect(importsIn("const from = 'x'\nconst text = \"import { a } from '~/cv'\"")).toEqual([])
  })
})

describe('import rules', () => {
  const outside = importOutside(['cv', 'app/app-services'])

  it('importOutside finds each form of a forbidden import', () => {
    expect(outside.test("import { a } from '~/backup'")).toBe(true)
    expect(outside.test("import type { A } from '~/backup'")).toBe(true)
    expect(outside.test("export { a } from '~/backup'")).toBe(true)
    expect(outside.test("import '~/backup/side-effect'")).toBe(true)
    expect(outside.test("await import('~/backup')")).toBe(true)
    expect(outside.test("type T = import('~/editor').X")).toBe(true)
    expect(outside.test("import { a } from '../backup/x'", 'editor/a.ts')).toBe(true)
    expect(outside.test("import { a } from '~/app/browser-services'")).toBe(true)
  })

  it('importOutside allows the listed folders and files, and packages', () => {
    expect(outside.test("import { a } from '~/cv'")).toBe(false)
    expect(outside.test("import { a } from '~/cv/model/cv'")).toBe(false)
    expect(outside.test("import { a } from '~/app/app-services'")).toBe(false)
    expect(outside.test("import { a } from './x'", 'cv/model/a.ts')).toBe(false)
    expect(outside.test("import { a } from 'react'")).toBe(false)
    // `cv-list` is not `cv`.
    expect(outside.test("import { a } from '~/cv-list'")).toBe(true)
  })

  it('staticFrom does not see a dynamic import', () => {
    expect(staticFrom('pdfjs-dist').test("await import('pdfjs-dist')")).toBe(false)
    expect(staticFrom('pdfjs-dist').test("import * as pdf from 'pdfjs-dist'")).toBe(true)
  })

  it('importOf can leave out type imports', () => {
    const value = importOf('~/editor', { types: false })
    expect(value.test("import type { A } from '~/editor'")).toBe(false)
    expect(value.test("import { a } from '~/editor'")).toBe(true)
  })

  it('offenders takes an import rule or a RegExp', () => {
    const files = [
      { file: 'ui/a.ts', text: "import { a } from '../editor/x'" },
      { file: 'ui/b.ts', text: 'window.alert(1)' },
    ]
    expect(offenders(files, importOutside(['ui']))).toEqual(['ui/a.ts'])
    expect(offenders(files, /\bwindow\./)).toEqual(['ui/b.ts'])
  })
})

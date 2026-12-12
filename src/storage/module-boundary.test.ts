import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const MODULE_DIR = import.meta.dirname

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const path = join(dir, item.name)
    if (item.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(item.name) && !item.name.includes('.test.') ? [path] : []
  })
}

/** The code without comments, so a name in a comment is not a use. */
function withoutComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
}

const files = sourceFiles(MODULE_DIR).map((file) => ({
  file: relative(MODULE_DIR, file),
  text: withoutComments(readFileSync(file, 'utf8')),
}))
const offenders = (pattern: RegExp, allowed: (file: string) => boolean = () => false) =>
  files.filter(({ file, text }) => !allowed(file) && pattern.test(text)).map(({ file }) => file)

describe('withoutComments', () => {
  it('removes block and line comments', () => {
    expect(withoutComments('/** indexedDB */ a // localStorage\nb')).toBe(' a \nb')
  })
})

describe('storage module boundary', () => {
  it('has source files', () => {
    expect(files.length).toBeGreaterThan(5)
  })

  it('does not import the UI, the editor or the app edge', () => {
    expect(offenders(/^\s*(import|export)\s[^(;]*?from\s+['"]~\/(ui|editor|app)(\/|['"])/m)).toEqual([])
  })

  it('does not depend on React or the PDF library', () => {
    expect(offenders(/from ['"](react(-dom)?|@react-pdf\/[^'"]*)(\/[^'"]*)?['"]/)).toEqual([])
  })

  it('uses the browser globals only at the edge (browser-storage.ts)', () => {
    const browserGlobal = /\b(localStorage|indexedDB|navigator|window)\b/
    expect(browserGlobal.test('openCVDatabase(indexedDB)')).toBe(true)
    expect(offenders(browserGlobal, (file) => file === 'browser-storage.ts')).toEqual([])
  })

  it('has IndexedDB code only in indexeddb/ and the edge', () => {
    const allowed = (file: string) => file.startsWith('indexeddb/') || file === 'browser-storage.ts' || file === 'index.ts'
    expect(offenders(/\bIDB[A-Z]\w*|from ['"]~\/storage\/indexeddb\//, allowed)).toEqual([])
  })
})

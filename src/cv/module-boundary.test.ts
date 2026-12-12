import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const MODULE_DIR = join(import.meta.dirname, '.')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const path = join(dir, item.name)
    if (item.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(item.name) && !item.name.includes('.test.') ? [path] : []
  })
}

const FORBIDDEN = [
  { name: 'React', pattern: /from ['"]react(-dom)?(\/[^'"]*)?['"]/ },
  { name: 'the PDF library', pattern: /@react-pdf/ },
  { name: 'TanStack', pattern: /@tanstack\// },
  { name: 'localStorage', pattern: /\blocalStorage\s*[.[]/ },
  { name: 'IndexedDB', pattern: /\bindexedDB\s*[.[]/ },
  { name: 'window', pattern: /\bwindow\./ },
  { name: 'code outside the CV model', pattern: /from ['"]~\/(?!cv['"/])/ },
]

describe('migration steps are frozen snapshots', () => {
  const steps = sourceFiles(join(MODULE_DIR, 'migrations')).filter((file) => /v\d+-to-v\d+\.ts$/.test(file))

  it('has steps', () => {
    expect(steps.length).toBeGreaterThan(0)
  })

  it('imports nothing from the current model or the section types', () => {
    const offenders = steps.filter((file) => /from ['"]~\/cv\/(model|sections|operations)\//.test(readFileSync(file, 'utf8')))
    expect(offenders).toEqual([])
  })
})

describe('operations get ids by injection', () => {
  it('no operation imports the default id factory', () => {
    const operations = sourceFiles(join(MODULE_DIR, 'operations'))
    const offenders = operations.filter((file) => /\bcreateId\b/.test(readFileSync(file, 'utf8')))
    expect(operations.length).toBeGreaterThan(0)
    expect(offenders).toEqual([])
  })
})

describe('CV model module boundary', () => {
  const files = sourceFiles(MODULE_DIR)

  it('has source files', () => {
    expect(files.length).toBeGreaterThan(10)
  })

  it.each(FORBIDDEN)('does not depend on $name', ({ pattern }) => {
    const offenders = files.filter((file) => pattern.test(readFileSync(file, 'utf8')))
    expect(offenders).toEqual([])
  })
})

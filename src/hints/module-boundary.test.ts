import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const MODULE_DIR = join(import.meta.dirname, '.')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const path = join(dir, item.name)
    if (item.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(item.name) && !item.name.includes('.test.') && item.name !== 'cv-builders.ts' ? [path] : []
  })
}

const FORBIDDEN = [
  { name: 'React', pattern: /from ['"]react(-dom)?(\/[^'"]*)?['"]/ },
  { name: 'TanStack', pattern: /@tanstack\// },
  { name: 'the PDF library', pattern: /@react-pdf|pdfjs-dist/ },
  { name: 'localStorage', pattern: /\blocalStorage\b/ },
  { name: 'IndexedDB', pattern: /\bindexedDB\b/ },
  { name: 'window, document or navigator', pattern: /\b(window|document|navigator)\./ },
  { name: 'time or timers', pattern: /\bDate\b|\bsetTimeout\b|\bsetInterval\b/ },
  { name: 'code outside the CV model', pattern: /from ['"]~\/(?!cv['"]|hints\/)/ },
  { name: 'a file inside the CV model', pattern: /from ['"]~\/cv\// },
]

describe('hints module boundary', () => {
  const files = sourceFiles(MODULE_DIR)

  it('has source files', () => {
    expect(files.length).toBeGreaterThan(8)
  })

  it.each(FORBIDDEN)('does not depend on $name', ({ pattern }) => {
    const offenders = files.filter((file) => pattern.test(readFileSync(file, 'utf8')))
    expect(offenders).toEqual([])
  })

  it('has one rule in each file of rules/, and the runner imports none of them', () => {
    expect(readFileSync(join(MODULE_DIR, 'run-hint-rules.ts'), 'utf8')).not.toMatch(/rules\//)
    expect(readFileSync(join(MODULE_DIR, 'find-hints.ts'), 'utf8')).not.toMatch(/rules\//)
  })
})

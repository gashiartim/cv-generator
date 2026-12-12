import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = readdirSync(import.meta.dirname)
  .filter((name) => /\.tsx?$/.test(name) && !name.includes('.test.'))
  .map((name) => ({ name, text: readFileSync(join(import.meta.dirname, name), 'utf8') }))

describe('landing module boundary', () => {
  it('loads no PDF library, no storage and no app services (the page is static and fast)', () => {
    const heavy = /from ['"](~\/(render|preview|storage|app|editor|cv-list)|@react-pdf\/|pdfjs-dist)/
    expect(files.filter(({ text }) => heavy.test(text)).map(({ name }) => name)).toEqual([])
  })
})

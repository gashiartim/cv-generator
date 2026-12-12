import { describe, expect, it } from 'vitest'
import { moduleFiles, offenders, staticFrom } from '~/testing/module-files'

describe('shared UI module boundary (src/ui)', () => {
  const files = moduleFiles('ui')

  it('has source files', () => {
    expect(files.length).toBeGreaterThan(3)
  })

  it('does not import the editor or the app edge', () => {
    expect(offenders(files, staticFrom('~/(editor|app)(/|[\'"])'))).toEqual([])
  })
})

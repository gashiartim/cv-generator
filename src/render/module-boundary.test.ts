import { describe, expect, it } from 'vitest'
import { moduleFiles, offenders, staticFrom } from '~/testing/module-files'

describe('render module boundary', () => {
  it('does not import the UI, the editor, the app edge or the Preview', () => {
    expect(offenders(moduleFiles('render'), staticFrom('~/(ui|editor|app|preview)(/|[\'"])'))).toEqual([])
  })
})

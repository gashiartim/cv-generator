import { describe, expect, it } from 'vitest'
import { moduleFiles, offenders, staticFrom } from '~/testing/module-files'

describe('session ports module boundary (src/session-ports)', () => {
  const files = moduleFiles('session-ports')

  it('does not import the editor, the app edge, the UI or React', () => {
    expect(offenders(files, staticFrom('(~/(editor|app|ui)(/|[\'"])|react)'))).toEqual([])
  })

  it('uses no browser global', () => {
    expect(offenders(files, /\b(window|document|BroadcastChannel|localStorage|indexedDB|navigator)\b/)).toEqual([])
  })
})

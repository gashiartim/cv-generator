import { describe, expect, it } from 'vitest'
import { moduleFiles, offenders, staticFrom } from '~/testing/module-files'

describe('editor module boundary', () => {
  const files = moduleFiles('editor')

  it('has source files', () => {
    expect(files.length).toBeGreaterThan(20)
  })

  it('imports the app edge only through ~/app/app-services', () => {
    expect(offenders(files, staticFrom('~/app/(?!app-services[\'"])'))).toEqual([])
  })

  it('does not import the CV list module', () => {
    expect(offenders(files, staticFrom('~/cv-list[\'"/]'))).toEqual([])
  })

  it('does not import the Backup module, except the backup button of the header (it moves to the app edge)', () => {
    const backupButton = 'editor/shell/EditorBackupButton.tsx'
    expect(offenders(files, staticFrom('~/backup[\'"/]'), (file) => file === backupButton)).toEqual([])
  })

  it('uses no global for lifecycle, storage, channels, timers or the clock (they come from the services)', () => {
    const globals =
      /\b(window\.addEventListener|document\.addEventListener|BroadcastChannel|setTimeout|setInterval|Date\.now|localStorage|indexedDB|navigator\.storage)\b|new Date\(\)/
    expect(globals.test('timers.setTimeout(save, 800)')).toBe(true)
    // `timers.setTimeout` is the injected service, not the global.
    const globalUse = new RegExp(`(?<![.\\w])(${globals.source})`)
    expect(globalUse.test('timers.setTimeout(save, 800)')).toBe(false)
    expect(globalUse.test('setTimeout(save, 800)')).toBe(true)
    expect(offenders(files, globalUse)).toEqual([])
  })
})

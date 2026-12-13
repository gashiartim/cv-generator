import { describe, expect, it } from 'vitest'
import { importOutside, moduleFiles, offenders } from '~/testing/module-files'

/**
 * What the CV list may import. It never imports the editor, the landing page
 * or a feature module (for example `~/backup`): features come in through the
 * extension points (`CVListExtensions`, `StartScreen` `moreChoices`). The app
 * edge only through its services.
 */
const ALLOWED = ['app/app-services', 'cv', 'cv-list', 'examples', 'preview', 'storage', 'ui']

describe('CV list module boundary (src/cv-list)', () => {
  const files = moduleFiles('cv-list')
  const outside = importOutside(ALLOWED)

  it('has source files', () => {
    expect(files.map(({ file }) => file)).toEqual(expect.arrayContaining(['cv-list/index.ts', 'cv-list/CVListScreen.tsx']))
  })

  it('the pattern finds a forbidden import', () => {
    expect(outside.test("import { BackupReminder } from '~/backup'")).toBe(true)
    expect(outside.test("import { OpenCV } from '~/editor/session/OpenCV'")).toBe(true)
    expect(outside.test("import { LandingPage } from '~/landing'")).toBe(true)
    expect(outside.test("import { createBrowserServices } from '~/app/browser-services'")).toBe(true)
    expect(outside.test("import { useRepositoryServices } from '~/app/app-services'")).toBe(false)
  })

  it(`imports only ${ALLOWED.map((name) => `~/${name}`).join(', ')}`, () => {
    expect(offenders(files, outside)).toEqual([])
  })
})

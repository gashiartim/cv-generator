import { describe, expect, it, vi } from 'vitest'
import {
  addSection,
  createCV,
  CURRENT_SCHEMA_VERSION,
  SECTION_TYPES,
  setPhoto,
  touchCV,
  type CV,
} from '~/cv'
import { legacyV2State } from '~/cv/migrations/legacy-fixtures'
import { allIds, LATER, NOW, sequentialIds } from '~/cv/testing/test-helpers'
import { createExampleCV } from '~/examples/example-cv'
import { InMemoryCVRepository } from '~/storage'
import {
  backupFileName,
  chooseImportedCV,
  createBackupFile,
  exportBackup,
  hasSameContent,
  importBackupFiles,
  importFailureMessage,
  importSummaryText,
  MAX_BACKUP_FILE_BYTES,
  needsBackup,
  readBackupFile,
  readChosenFile,
  storeImportedCV,
  type ChosenFile,
} from '~/backup'

const EXPORT_TIME = '2026-04-01T08:00:00.000Z'
const EXPORT_DATE = '2026-04-01'
const IMPORT_TIME = '2026-05-01T08:00:00.000Z'
const PHOTO = 'data:image/png;base64,iVBORw0KGgo='

const context = (prefix = 'new') => ({ now: IMPORT_TIME, newId: sequentialIds(prefix), locale: 'en-GB' })

/** A CV with content in each section type and a photo. */
function fullCV(): CV {
  const example = createExampleCV({ now: NOW, newId: sequentialIds('ex') })
  const withCustom = addSection(example, sequentialIds('custom'), 'custom', 'Volunteering')
  return touchCV(setPhoto(withCustom, { dataUrl: PHOTO }), LATER)
}

function file(name: string, text: string, type = 'application/json'): ChosenFile {
  return { name, type, size: text.length, text: async () => text }
}

function repository() {
  return new InMemoryCVRepository({ context: { now: () => IMPORT_TIME, newId: sequentialIds('repo'), locale: 'en-GB' } })
}

describe('Backup file export', () => {
  it('writes the full CV with its schema version and the export time as the last backup', () => {
    const cv = fullCV()
    const backup = createBackupFile(cv, EXPORT_TIME, EXPORT_DATE)
    const json = JSON.parse(backup.text)
    expect(json.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    expect(json.lastBackupAt).toBe(EXPORT_TIME)
    expect(backup.cv).toEqual({ ...cv, lastBackupAt: EXPORT_TIME })
    expect(backup.cv.updatedAt).toBe(cv.updatedAt)
  })

  it('names the file after the CV name and the export date', () => {
    expect(backupFileName({ name: 'Frontend: Acme / 2026' }, EXPORT_DATE)).toBe('Frontend-Acme-2026-backup-2026-04-01.json')
    expect(backupFileName({ name: '   ' }, EXPORT_DATE)).toBe('CV-backup-2026-04-01.json')
  })

  it('names the file with the local date it gets, not the UTC date of the export time', () => {
    const backup = createBackupFile(fullCV(), '2026-04-01T23:30:00.000Z', '2026-04-02')
    expect(backup.fileName.endsWith('-backup-2026-04-02.json')).toBe(true)
    expect(backup.cv.lastBackupAt).toBe('2026-04-01T23:30:00.000Z')
  })

  it('gives the file, then stores the backup time with a compare-and-save that keeps updatedAt', async () => {
    const repo = repository()
    const cv = fullCV()
    await repo.save(cv)
    const save = vi.fn()
    const result = await exportBackup({ cv, now: EXPORT_TIME, localDate: EXPORT_DATE, save, writer: repo })
    expect(save).toHaveBeenCalledWith(expect.stringContaining('"schemaVersion"'), result.fileName)
    expect(result.marked).toBe('saved')
    expect(await repo.get(cv.id)).toEqual({ ...cv, lastBackupAt: EXPORT_TIME })
  })

  it('does not overwrite a newer change of another tab, but still gives the file', async () => {
    const repo = repository()
    const cv = fullCV()
    const newer = touchCV(cv, '2026-03-01T00:00:00.000Z')
    await repo.save(newer)
    const save = vi.fn()
    const result = await exportBackup({ cv, now: EXPORT_TIME, localDate: EXPORT_DATE, save, writer: repo })
    expect(save).toHaveBeenCalledOnce()
    expect(result.marked).toBe('changed')
    expect(await repo.get(cv.id)).toEqual(newer)
  })

  it('still gives the file when the storage fails', async () => {
    const writer = { saveIfUnchanged: vi.fn(async () => Promise.reject(new Error('quota'))) }
    const save = vi.fn()
    const result = await exportBackup({ cv: fullCV(), now: EXPORT_TIME, localDate: EXPORT_DATE, save, writer })
    expect(save).toHaveBeenCalledOnce()
    expect(result.marked).toBe('failed')
  })
})

describe('Backup file import', () => {
  it('round trip: export then import gives the same CV, with each section type and the photo', () => {
    const cv = fullCV()
    expect(new Set(cv.sections.map((section) => section.type))).toEqual(new Set(SECTION_TYPES))
    const backup = createBackupFile(cv, EXPORT_TIME, EXPORT_DATE)
    const read = readBackupFile(backup.text, context())
    expect(read).toEqual({ ok: true, cv: backup.cv })
    if (read.ok) expect(read.cv.contactDetails.photo).toEqual({ dataUrl: PHOTO })
  })

  it('reads a file of an earlier schema version through the migration chain', () => {
    const read = readBackupFile(JSON.stringify({ schemaVersion: 2, ...legacyV2State }), context())
    expect(read.ok).toBe(true)
    if (read.ok) {
      expect(read.cv.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
      expect(read.cv.contactDetails.name).toBe(legacyV2State.personal.name)
    }
  })

  it('refuses a file of a newer version', () => {
    const text = JSON.stringify({ ...fullCV(), schemaVersion: CURRENT_SCHEMA_VERSION + 1 })
    expect(readBackupFile(text, context())).toEqual({ ok: false, reason: 'newer-version' })
  })

  it.each([
    ['corrupt JSON', '{"schemaVersion": 3, "name": "Jane'],
    ['empty text', ''],
    ['JSON that is not a CV', '{"name": "package", "version": "1.0.0"}'],
    ['a JSON list', '[1, 2, 3]'],
    ['the old localStorage data (never a file)', JSON.stringify({ version: 2, state: legacyV2State })],
  ])('refuses %s as not a Backup file', (_case, text) => {
    expect(readBackupFile(text, context())).toEqual({ ok: false, reason: 'not-a-backup' })
  })

  it('refuses a file with an unknown version as damaged', () => {
    expect(readBackupFile('{"schemaVersion": 1.5}', context())).toEqual({ ok: false, reason: 'damaged' })
  })

  it('removes javascript: links and a remote photo', () => {
    const cv = fullCV()
    const unsafe = {
      ...cv,
      contactDetails: {
        ...cv.contactDetails,
        photo: { dataUrl: 'https://tracker.example/pixel.png' },
        links: [{ id: 'l1', url: 'javascript:alert(1)', label: 'Site' }],
      },
    }
    const read = readBackupFile(JSON.stringify(unsafe), context())
    expect(read.ok).toBe(true)
    if (!read.ok) return
    expect(read.cv.contactDetails.photo).toBeNull()
    expect(read.cv.contactDetails.links).toEqual([{ id: 'l1', url: '', label: 'Site' }])
    expect(JSON.stringify(read.cv)).not.toMatch(/javascript:|tracker\.example/)
  })

  it('gives each repeated id in the file a new id', () => {
    const cv = fullCV()
    const [first, second] = cv.sections
    const text = JSON.stringify({ ...cv, sections: [first, { ...second, id: first!.id }, ...cv.sections.slice(2)] })
    const read = readBackupFile(text, context())
    expect(read.ok).toBe(true)
    if (!read.ok) return
    const ids = allIds(read.cv)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('the import id rule: never replaces a CV', () => {
  it('keeps the id when it is free, and marks the CV changed and backed up now', async () => {
    const repo = repository()
    const cv = fullCV()
    const stored = await storeImportedCV(repo, cv, context())
    expect(stored).toEqual({ ...cv, updatedAt: IMPORT_TIME, lastBackupAt: IMPORT_TIME })
    expect(await repo.get(cv.id)).toEqual(stored)
  })

  it('makes an independent copy with new ids and a clear name when the id is taken', async () => {
    const repo = repository()
    const existing = fullCV()
    await repo.save(existing)
    const stored = await storeImportedCV(repo, { ...existing, name: 'From file' }, context())
    expect(stored.id).not.toBe(existing.id)
    expect(stored.name).toBe('From file (imported)')
    expect(allIds(stored).some((id) => allIds(existing).includes(id))).toBe(false)
    expect(await repo.get(existing.id)).toEqual(existing)
    expect(await repo.list()).toHaveLength(2)
  })

  it('uses create (insert only), so an unreadable record with the same id is not replaced', async () => {
    const created: CV[] = []
    const creator = {
      create: vi.fn(async (cv: CV) => {
        if (created.length === 0 && cv.id === 'taken') return 'exists' as const
        created.push(cv)
        return 'created' as const
      }),
    }
    const stored = await storeImportedCV(creator, { ...fullCV(), id: 'taken' }, context())
    expect(stored.id).not.toBe('taken')
    expect(creator.create).toHaveBeenCalledTimes(2)
  })

  it('chooses the copy for the start screen when the id is taken', async () => {
    const repo = repository()
    const existing = fullCV()
    await repo.save(existing)
    expect((await chooseImportedCV(repo, existing, context())).id).not.toBe(existing.id)
    const other = createCV({ now: NOW, newId: sequentialIds('other') })
    expect((await chooseImportedCV(repo, other, context())).id).toBe(other.id)
  })
})

describe('importBackupFiles', () => {
  it('imports each valid file and skips each other one with a reason; a skipped file changes nothing', async () => {
    const repo = repository()
    const good = createBackupFile(fullCV(), EXPORT_TIME, EXPORT_DATE)
    const outcomes = await importBackupFiles(
      [
        file('good.json', good.text),
        file('again.json', good.text),
        file('notes.txt', 'hello', 'text/plain'),
        file('broken.json', '{'),
        file('future.json', JSON.stringify({ ...good.cv, schemaVersion: 99 })),
      ],
      { repository: repo, context: context() },
    )
    expect(outcomes.map((outcome) => (outcome.status === 'imported' ? outcome.cv.name : outcome.reason))).toEqual([
      good.cv.name,
      `${good.cv.name} (imported)`,
      'wrong-type',
      'not-a-backup',
      'newer-version',
    ])
    expect(await repo.list()).toHaveLength(2)
    expect(importSummaryText(outcomes)).toBe('2 CVs imported. 3 files not imported.')
  })

  it('reports a failed store as not imported', async () => {
    const creator = { create: vi.fn(async () => Promise.reject(new Error('quota'))) }
    const [outcome] = await importBackupFiles([file('cv.json', createBackupFile(fullCV(), EXPORT_TIME, EXPORT_DATE).text)], {
      repository: creator,
      context: context(),
    })
    expect(outcome).toEqual({ fileName: 'cv.json', status: 'skipped', reason: 'not-stored' })
  })
})

describe('readChosenFile', () => {
  it('accepts a .json name with no media type', async () => {
    expect(await readChosenFile(file('cv.JSON', '{}', ''))).toEqual({ ok: true, text: '{}' })
  })

  it('refuses a file that is too large before it reads it', async () => {
    const text = vi.fn(async () => '{}')
    const big = { name: 'cv.json', type: 'application/json', size: MAX_BACKUP_FILE_BYTES + 1, text }
    expect(await readChosenFile(big)).toEqual({ ok: false, reason: 'too-large' })
    expect(text).not.toHaveBeenCalled()
  })

  it('reports a read error', async () => {
    const broken = { ...file('cv.json', ''), text: async () => Promise.reject(new Error('gone')) }
    expect(await readChosenFile(broken)).toEqual({ ok: false, reason: 'cannot-read' })
  })

  it('gives a clear message for each reason', () => {
    expect(importFailureMessage('cv.json', 'newer-version')).toMatch(/^cv\.json comes from a newer version/)
  })
})

describe('the backup reminder', () => {
  const at = (createdAt: string, updatedAt: string, lastBackupAt: string | null) => ({
    createdAt,
    updatedAt,
    lastBackupAt,
  })

  it.each([
    ['a new CV with no change', at(NOW, NOW, null), false],
    ['a changed CV that was never exported', at(NOW, LATER, null), true],
    ['a CV exported after its last change', at(NOW, NOW, LATER), false],
    ['a CV exported at its last change', at(NOW, LATER, LATER), false],
    ['a CV changed after its last export', at(NOW, LATER, NOW), true],
  ])('%s: %s', (_case, cv, expected) => {
    expect(needsBackup(cv)).toBe(expected)
  })

  it('goes away after an export and comes back after the next change', () => {
    const cv = fullCV()
    expect(needsBackup(cv)).toBe(true)
    const exported = createBackupFile(cv, EXPORT_TIME, EXPORT_DATE).cv
    expect(needsBackup(exported)).toBe(false)
    expect(needsBackup(touchCV(exported, '2026-04-02T00:00:00.000Z'))).toBe(true)
  })
})

describe('hasSameContent', () => {
  it('ignores updatedAt and lastBackupAt only', () => {
    const cv = fullCV()
    expect(hasSameContent(cv, { ...cv, updatedAt: EXPORT_TIME, lastBackupAt: EXPORT_TIME })).toBe(true)
    expect(hasSameContent(cv, { ...cv, name: 'Other' })).toBe(false)
  })
})

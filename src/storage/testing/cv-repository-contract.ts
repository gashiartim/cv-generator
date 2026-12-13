import { describe, expect, it } from 'vitest'
import { CURRENT_SCHEMA_VERSION } from '~/cv'
import type { CVRepository } from '~/storage/cv-repository'
import { exampleCV } from '~/storage/testing/fixtures'

/** Raw records by CV id. Each record is an object with that `id`. */
export type RawRecords = ReadonlyArray<readonly [string, unknown]>

/** Makes a new, isolated repository that holds the raw records. */
export type MakeRepository = (records?: RawRecords) => Promise<CVRepository>

/**
 * The behaviour that every CVRepository must have. Run it against each
 * implementation, so each one works wherever the interface is used.
 */
export function describeCVRepositoryContract(name: string, makeRepository: MakeRepository): void {
  describe(`${name} (CVRepository contract)`, () => {
    it('starts empty', async () => {
      const repository = await makeRepository()

      expect(await repository.list()).toEqual([])
      expect(await repository.get('missing')).toBeNull()
      expect(await repository.recordIds()).toEqual([])
    })

    it('saves a CV and reads it back', async () => {
      const repository = await makeRepository()
      const cv = exampleCV()

      await repository.save(cv)

      expect(await repository.get(cv.id)).toEqual(cv)
      expect(await repository.list()).toEqual([cv])
    })

    it('compare-and-save: saves when the stored CV has the expected updatedAt', async () => {
      const repository = await makeRepository()
      const cv = exampleCV({ updatedAt: '2026-01-01T00:00:00.000Z' })
      await repository.save(cv)
      const next = { ...cv, name: 'Next', updatedAt: '2026-01-02T00:00:00.000Z' }

      expect(await repository.saveIfUnchanged(next, cv.updatedAt)).toBe('saved')
      expect(await repository.get(cv.id)).toEqual(next)
    })

    it('compare-and-save: does not overwrite a CV that changed in between', async () => {
      const repository = await makeRepository()
      const cv = exampleCV({ updatedAt: '2026-01-01T00:00:00.000Z' })
      const other = { ...cv, name: 'Other tab', updatedAt: '2026-01-03T00:00:00.000Z' }
      await repository.save(other)

      const mine = { ...cv, name: 'Mine', updatedAt: '2026-01-04T00:00:00.000Z' }
      expect(await repository.saveIfUnchanged(mine, cv.updatedAt)).toBe('changed')
      expect(await repository.get(cv.id)).toEqual(other)
    })

    it('compare-and-save: writes nothing when the CV is not stored', async () => {
      const repository = await makeRepository()
      const cv = exampleCV()

      expect(await repository.saveIfUnchanged(cv, cv.updatedAt)).toBe('missing')
      expect(await repository.list()).toEqual([])
    })

    it('compare-and-save: keeps a later backup time of the stored CV (an export does not change updatedAt)', async () => {
      const repository = await makeRepository()
      const cv = exampleCV({ updatedAt: '2026-01-01T00:00:00.000Z' })
      await repository.save({ ...cv, lastBackupAt: '2026-01-05T00:00:00.000Z' })
      const next = { ...cv, name: 'Next', updatedAt: '2026-01-06T00:00:00.000Z' }

      expect(await repository.saveIfUnchanged(next, cv.updatedAt)).toBe('saved')
      expect(await repository.get(cv.id)).toEqual({ ...next, lastBackupAt: '2026-01-05T00:00:00.000Z' })
    })

    it('compare-and-save: never overwrites an unreadable record', async () => {
      const cv = exampleCV()
      const repository = await makeRepository([[cv.id, { id: cv.id, schemaVersion: CURRENT_SCHEMA_VERSION + 1 }]])

      expect(await repository.saveIfUnchanged(cv, cv.updatedAt)).toBe('changed')
      expect(await repository.list()).toEqual([])
    })

    it('replaces the CV with the same id', async () => {
      const repository = await makeRepository()
      const cv = exampleCV()
      const renamed = { ...cv, name: 'Backend – Initech' }

      await repository.save(cv)
      await repository.save(renamed)

      expect(await repository.list()).toEqual([renamed])
    })

    it('lists the most recently updated CV first', async () => {
      const repository = await makeRepository()
      const old = exampleCV({ name: 'Old', updatedAt: '2026-01-01T00:00:00.000Z' })
      const recent = exampleCV({ name: 'Recent', updatedAt: '2026-02-01T00:00:00.000Z' })
      const middle = exampleCV({ name: 'Middle', updatedAt: '2026-01-15T00:00:00.000Z' })

      await repository.save(old)
      await repository.save(recent)
      await repository.save(middle)

      expect((await repository.list()).map((cv) => cv.name)).toEqual(['Recent', 'Middle', 'Old'])
    })

    it('stores a copy and returns copies', async () => {
      const repository = await makeRepository()
      const cv = exampleCV()

      await repository.save(cv)
      cv.name = 'Changed after save'
      const read = await repository.get(cv.id)
      if (!read) throw new Error('The CV is missing')
      read.contactDetails.name = 'Changed after read'

      expect(await repository.get(cv.id)).toMatchObject({ name: 'Frontend – Acme', contactDetails: { name: 'Jane Doe' } })
    })

    it('creates a CV that does not exist', async () => {
      const repository = await makeRepository()
      const cv = exampleCV()

      expect(await repository.create(cv)).toBe('created')
      expect(await repository.get(cv.id)).toEqual(cv)
    })

    it('does not replace a stored CV on create', async () => {
      const repository = await makeRepository()
      const cv = exampleCV()
      await repository.save(cv)

      expect(await repository.create({ ...cv, name: 'Replacement' })).toBe('exists')
      expect(await repository.get(cv.id)).toEqual(cv)
    })

    it('stores a copy on create', async () => {
      const repository = await makeRepository()
      const cv = exampleCV()

      await repository.create(cv)
      cv.name = 'Changed after create'

      expect(await repository.get(cv.id)).toMatchObject({ name: 'Frontend – Acme' })
    })

    it('deletes a CV and returns it', async () => {
      const repository = await makeRepository()
      const kept = exampleCV({ name: 'Kept' })
      const deleted = exampleCV({ name: 'Deleted' })
      await repository.save(kept)
      await repository.save(deleted)

      expect(await repository.delete(deleted.id)).toEqual(deleted)
      expect(await repository.get(deleted.id)).toBeNull()
      expect(await repository.list()).toEqual([kept])
    })

    it('returns null when it deletes a CV that does not exist', async () => {
      const repository = await makeRepository()

      expect(await repository.delete('missing')).toBeNull()
    })

    it('undoes a delete when the returned CV is saved again', async () => {
      const repository = await makeRepository()
      const cv = exampleCV()
      await repository.save(cv)

      const removed = await repository.delete(cv.id)
      if (!removed) throw new Error('Nothing was deleted')
      await repository.save(removed)

      expect(await repository.get(cv.id)).toEqual(cv)
    })

    describe('corrupt or unknown stored data', () => {
      const corrupt: RawRecords = [
        ['newer', { id: 'newer', schemaVersion: CURRENT_SCHEMA_VERSION + 1 }],
        ['unknown-version', { id: 'unknown-version', schemaVersion: 0.5 }],
        ['unknown-shape', { id: 'unknown-shape', hello: 'world' }],
        ['bad-fields', { id: 'bad-fields', schemaVersion: 'three', sections: 'none' }],
      ]

      it('leaves it out of the list and does not fail', async () => {
        const good = exampleCV()
        const repository = await makeRepository([...corrupt, [good.id, good]])

        expect(await repository.list()).toEqual([good])
      })

      it('returns null for it from get', async () => {
        const repository = await makeRepository(corrupt)

        for (const [id] of corrupt) expect(await repository.get(id)).toBeNull()
      })

      it('removes it on delete and returns null', async () => {
        const repository = await makeRepository(corrupt)

        expect(await repository.delete('unknown-shape')).toBeNull()
        expect(await repository.get('unknown-shape')).toBeNull()
      })

      it('does not replace it on create', async () => {
        const repository = await makeRepository(corrupt)
        const cv = { ...exampleCV(), id: 'newer' }

        expect(await repository.create(cv)).toBe('exists')
        expect(await repository.get('newer')).toBeNull()
        expect(await repository.list()).toEqual([])
      })

      it('gives its id in recordIds (the record exists), and not after a delete', async () => {
        const good = exampleCV()
        const repository = await makeRepository([...corrupt, [good.id, good]])

        expect((await repository.recordIds()).sort()).toEqual([...corrupt.map(([id]) => id), good.id].sort())
        await repository.delete('newer')
        expect(await repository.recordIds()).not.toContain('newer')
      })

      it('reads a partial CV with defaults', async () => {
        const repository = await makeRepository([['partial', { id: 'partial', schemaVersion: CURRENT_SCHEMA_VERSION, name: 'Partial' }]])

        expect(await repository.get('partial')).toMatchObject({ id: 'partial', name: 'Partial', schemaVersion: CURRENT_SCHEMA_VERSION })
        expect(await repository.list()).toHaveLength(1)
      })
    })
  })
}

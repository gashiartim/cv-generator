import { describe, expect, it } from 'vitest'
import { InMemoryCVRepository } from '~/storage/in-memory-cv-repository'
import { exampleCV, testStoredContext } from '~/storage/testing/fixtures'

/**
 * Delete then undo of a CV, as the CV list does it (#17): `delete` returns the
 * removed CV, and the undo puts it back with `create` (insert only), so an
 * undo never replaces a CV that has this id now.
 */

async function threeCVs() {
  const repository = new InMemoryCVRepository({ context: testStoredContext() })
  const cvs = [
    exampleCV({ name: 'Oldest', updatedAt: '2026-01-01T00:00:00.000Z' }),
    exampleCV({ name: 'Middle', updatedAt: '2026-02-01T00:00:00.000Z' }),
    exampleCV({ name: 'Newest', updatedAt: '2026-03-01T00:00:00.000Z' }),
  ]
  for (const cv of cvs) await repository.save(cv)
  return { repository, middle: cvs[1]! }
}

const names = async (repository: InMemoryCVRepository) => (await repository.list()).map((cv) => cv.name)

describe('delete then undo of a CV', () => {
  it('puts the CV back with all its content, at its position in the list', async () => {
    const { repository, middle } = await threeCVs()
    const before = await names(repository)

    const removed = await repository.delete(middle.id)
    expect(removed).toEqual(middle)
    expect(await names(repository)).toEqual(['Newest', 'Oldest'])

    expect(await repository.create(removed!)).toBe('created')
    expect(await repository.get(middle.id)).toEqual(middle)
    expect(await names(repository)).toEqual(before)
  })

  it('a second undo of the same delete changes nothing', async () => {
    const { repository, middle } = await threeCVs()
    const removed = await repository.delete(middle.id)
    await repository.create(removed!)

    expect(await repository.create(removed!)).toBe('exists')
    expect(await repository.list()).toHaveLength(3)
  })

  it('does not replace a CV that has the id now (for example from another tab)', async () => {
    const { repository, middle } = await threeCVs()
    const removed = await repository.delete(middle.id)
    const other = { ...middle, name: 'Saved again in another tab', updatedAt: '2026-04-01T00:00:00.000Z' }
    await repository.save(other)

    expect(await repository.create(removed!)).toBe('exists')
    expect(await repository.get(middle.id)).toEqual(other)
  })

  it('does not replace an unreadable record that has the id now', async () => {
    const middle = exampleCV({ name: 'Middle' })
    const repository = new InMemoryCVRepository({ context: testStoredContext() })
    await repository.save(middle)
    const removed = await repository.delete(middle.id)
    const unreadable = new InMemoryCVRepository({
      context: testStoredContext(),
      records: [[middle.id, { id: middle.id, schemaVersion: 999 }]],
    })

    expect(await unreadable.create(removed!)).toBe('exists')
    expect(await unreadable.get(middle.id)).toBeNull()
  })
})

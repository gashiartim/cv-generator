import { describe, expect, it } from 'vitest'
import { CURRENT_SCHEMA_VERSION } from '~/cv'
import { InMemoryCVRepository } from '~/storage/in-memory-cv-repository'
import { createMemoryPendingEditStorage, createPendingEditStore } from '~/storage/pending-edit-store'
import { PENDING_EDIT_GRACE_MS, sweepPendingEdits } from '~/storage/pending-edit-sweep'
import { exampleCV, testStoredContext } from '~/storage/testing/fixtures'

const NOW = '2026-04-01T12:00:00.000Z'
const minutesBefore = (minutes: number) => new Date(Date.parse(NOW) - minutes * 60_000).toISOString()

function setup() {
  let time = NOW
  let revision = 0
  const context = { ...testStoredContext(), now: () => time, newId: () => `rev-${++revision}` }
  const storage = createMemoryPendingEditStorage()
  const pendingEdits = createPendingEditStore(storage, context)
  const stored = exampleCV({ name: 'Stored' })
  const repository = new InMemoryCVRepository({
    context,
    records: [
      [stored.id, stored],
      ['newer-version', { id: 'newer-version', schemaVersion: CURRENT_SCHEMA_VERSION + 1 }],
    ],
  })
  /** Writes a pending edit as of `minutes` ago. */
  function writeAgo(cvId: string, minutes: number, writer = 'tab') {
    time = minutesBefore(minutes)
    pendingEdits.write({ cv: { ...exampleCV({ name: 'Unsaved' }), id: cvId }, baseUpdatedAt: NOW, writer })
    time = NOW
  }
  const keys = () =>
    Array.from({ length: storage.length }, (_, index) => storage.key(index))
      .filter((key): key is string => key !== null)
      .sort()
  return { storage, pendingEdits, repository, stored, writeAgo, keys }
}

describe('sweepPendingEdits', () => {
  it.each([
    ['of a stored CV, however old', (s: ReturnType<typeof setup>) => s.writeAgo(s.stored.id, 60 * 24 * 365), 0],
    ['of a record that cannot be read here (a newer version)', (s: ReturnType<typeof setup>) => s.writeAgo('newer-version', 60 * 24), 0],
    ['of a deleted CV, written within the grace time', (s: ReturnType<typeof setup>) => s.writeAgo('deleted', 1), 0],
    ['of a deleted CV, older than the grace time', (s: ReturnType<typeof setup>) => s.writeAgo('deleted', PENDING_EDIT_GRACE_MS / 60_000 + 1), 1],
    ['of a deleted CV, with a time far in the future (the clock was changed)', (s: ReturnType<typeof setup>) => s.writeAgo('deleted', -60 * 24), 1],
    ['of a deleted CV, with a record that cannot be read', (s: ReturnType<typeof setup>) => s.storage.setItem('craftcv:pending-edit:deleted:tab', '{broken'), 1],
    ['in the older format (one key per CV)', (s: ReturnType<typeof setup>) => s.storage.setItem(`craftcv:pending-edit:${s.stored.id}`, '{"writer":"w"}'), 1],
    ['with a key of an unknown format', (s: ReturnType<typeof setup>) => s.storage.setItem('craftcv:pending-edit:a:b:c', '{}'), 1],
  ])('a pending edit %s (removed: %i)', async (_name, arrange, removed) => {
    const world = setup()
    arrange(world)
    const before = world.keys().length

    expect(await sweepPendingEdits({ pendingEdits: world.pendingEdits, repository: world.repository, now: NOW })).toBe(removed)
    expect(world.keys()).toHaveLength(before - removed)
  })

  it('does not touch other keys of the app', async () => {
    const world = setup()
    world.storage.setItem('craftcv:state', '{"old":"cv"}')
    world.writeAgo('deleted', 60)

    await sweepPendingEdits({ pendingEdits: world.pendingEdits, repository: world.repository, now: NOW })

    expect(world.keys()).toEqual(['craftcv:state'])
  })

  it('does not remove a pending edit that a live session wrote again after the sweep read it', async () => {
    const world = setup()
    world.writeAgo('deleted', 60)
    const entries = world.pendingEdits.entries()
    world.writeAgo('deleted', 0)

    entries.forEach((entry) => world.pendingEdits.removeEntry(entry))

    expect(world.pendingEdits.list('deleted')).toHaveLength(1)
  })

  it('gives the CV id and write time of each entry', () => {
    const world = setup()
    world.writeAgo(world.stored.id, 5)
    world.storage.setItem('craftcv:pending-edit:old-format', '{}')

    expect(world.pendingEdits.entries()).toEqual(
      expect.arrayContaining([
        { cvId: world.stored.id, writtenAt: minutesBefore(5) },
        { cvId: null, writtenAt: null },
      ]),
    )
  })
})

import { vi } from 'vitest'
import type { AppServices } from '~/app/app-services'
import { fakePhotoCodec } from '~/photo-port/testing/fake-photo-codec'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { createLocalCalendar, createLocalChangeFeed, type Timers } from '~/session-ports'
import { createSaveTracker } from '~/session-ports'
import type { PdfReader } from '~/preview'
import type { CVRenderer, TemplateSummary } from '~/render'
import { createMemoryPendingEditStorage, createPendingEditStore, InMemoryCVRepository } from '~/storage'

export const TEST_NOW = '2026-04-01T08:00:00.000Z'

/** The template list of the fake catalog. */
export const TEST_TEMPLATES: readonly TemplateSummary[] = [
  { id: 'modern', name: 'Modern', defaultFontPairId: 'inter', showsPhoto: false },
  { id: 'classic', name: 'Classic', defaultFontPairId: 'source-serif', showsPhoto: false },
]

/** The global timers, so `vi.useFakeTimers()` in a test controls them. */
export const testTimers: Timers = {
  setTimeout: (callback, delayMs) => setTimeout(callback, delayMs),
  clearTimeout: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
}

/** App services for tests: storage in memory, a fake renderer and reader, no browser globals. */
export function testServices(overrides: Partial<AppServices> = {}): AppServices & { repository: InMemoryCVRepository } {
  const newId = sequentialIds('id')
  const repository = new InMemoryCVRepository({ context: { now: () => TEST_NOW, newId, locale: 'en-GB' } })
  const renderer: CVRenderer = { render: vi.fn(async () => new Uint8Array([1])) }
  const reader: PdfReader = {
    open: async () => ({
      pageCount: 1,
      rasterizePage: async () => document.createElement('canvas'),
      destroy: () => undefined,
    }),
  }
  return {
    repository,
    legacyMove: { status: 'no-legacy-data' },
    renderer,
    reader,
    savePdf: vi.fn(),
    clock: { now: () => TEST_NOW },
    calendar: createLocalCalendar('UTC'),
    timers: testTimers,
    newId,
    locale: 'en-GB',
    changes: createLocalChangeFeed(),
    pageLifecycle: { onHide: () => () => undefined, blockClose: () => () => undefined },
    saveTracker: createSaveTracker(),
    pendingEdits: createPendingEditStore(createMemoryPendingEditStorage(), { now: () => TEST_NOW, newId, locale: 'en-GB' }),
    templates: { list: async () => TEST_TEMPLATES },
    photoCodec: fakePhotoCodec(),
    saveBackupFile: vi.fn(),
    requestPersistentStorage: vi.fn(async () => 'persisted' as const),
    ...overrides,
  } as AppServices & { repository: InMemoryCVRepository }
}

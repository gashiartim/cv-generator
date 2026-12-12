import { vi } from 'vitest'
import type { AppServices } from '~/app/app-services'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { createLocalChangeFeed } from '~/editor/state/local-change-feed'
import { createSaveTracker } from '~/editor/state/save-tracker'
import type { PdfReader } from '~/preview'
import type { CVRenderer, TemplateSummary } from '~/render'
import { InMemoryCVRepository } from '~/storage'

export const TEST_NOW = '2026-04-01T08:00:00.000Z'

/** The template list of the fake catalog. */
export const TEST_TEMPLATES: readonly TemplateSummary[] = [
  { id: 'modern', name: 'Modern', defaultFontPairId: 'inter' },
  { id: 'classic', name: 'Classic', defaultFontPairId: 'source-serif' },
]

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
    newId,
    locale: 'en-GB',
    changes: createLocalChangeFeed(),
    pageLifecycle: { onHide: () => () => undefined },
    saveTracker: createSaveTracker(),
    templates: { list: async () => TEST_TEMPLATES },
    requestPersistentStorage: vi.fn(async () => 'persisted' as const),
    ...overrides,
  } as AppServices & { repository: InMemoryCVRepository }
}

import { vi } from 'vitest'
import type { AppServices } from '~/app/app-services'
import { fakePhotoCodec } from '~/editor/contact/photo/testing/fake-photo-codec'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { createLocalChangeFeed } from '~/editor/state/local-change-feed'
import { createSaveTracker } from '~/editor/state/save-tracker'
import type { PdfReader } from '~/preview'
import type { CVRenderer } from '~/render'
import { InMemoryCVRepository } from '~/storage'

export const TEST_NOW = '2026-04-01T08:00:00.000Z'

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
    photoCodec: fakePhotoCodec(),
    ...overrides,
  } as AppServices & { repository: InMemoryCVRepository }
}

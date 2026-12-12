import type { CV } from '~/cv'
import type { CVRepository } from '~/storage/cv-repository'
import { compareForList, readStoredCV, type StoredCVContext } from '~/storage/stored-cv'

export type InMemoryCVRepositoryOptions = {
  context: StoredCVContext
  /** Raw stored records by CV id, to start with (for example corrupt data in a test). */
  records?: Iterable<readonly [string, unknown]>
}

/**
 * A CVRepository that keeps the CVs in memory. For tests and for code that
 * needs a repository without a browser. It reads and copies data as the
 * IndexedDB repository does.
 */
export class InMemoryCVRepository implements CVRepository {
  private readonly records: Map<string, unknown>
  private readonly context: StoredCVContext

  constructor({ context, records = [] }: InMemoryCVRepositoryOptions) {
    this.context = context
    this.records = new Map(Array.from(records, ([key, value]) => [key, structuredClone(value)]))
  }

  async list(): Promise<CV[]> {
    return Array.from(this.records, ([key, raw]) => readStoredCV(key, raw, this.context))
      .filter((cv): cv is CV => cv !== null)
      .sort(compareForList)
  }

  async get(id: string): Promise<CV | null> {
    return this.records.has(id) ? readStoredCV(id, this.records.get(id), this.context) : null
  }

  async save(cv: CV): Promise<void> {
    this.records.set(cv.id, structuredClone(cv))
  }

  async delete(id: string): Promise<CV | null> {
    if (!this.records.has(id)) return null
    const removed = readStoredCV(id, this.records.get(id), this.context)
    this.records.delete(id)
    return removed
  }
}

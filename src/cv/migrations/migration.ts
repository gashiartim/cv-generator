import type { IdFactory } from '~/cv/model/id'

export type MigrationContext = {
  /** ISO 8601 timestamp for new timestamps. */
  now: string
  /** The browser locale. It selects the default paper size. */
  locale?: string
  /** Makes ids for new parts. */
  newId: IdFactory
}

/**
 * One step of the migration chain: it converts data of version `from` into
 * data of version `to` (always from + 1). The input can be partial or bad;
 * a step must not throw for it. A step is a frozen snapshot: it writes the
 * shape of its own `to` version and does not use the current model.
 */
export interface Migration {
  readonly from: number
  readonly to: number
  migrate(data: unknown, context: MigrationContext): unknown
}

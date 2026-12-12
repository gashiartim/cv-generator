export type MigrationContext = {
  /** ISO 8601 timestamp for new timestamps. */
  now: string
  /** The browser locale. It selects the default paper size. */
  locale?: string
}

/**
 * One step of the migration chain: it converts data of version `from` into
 * data of version `to` (always from + 1). The input can be partial or bad;
 * a step must not throw for it.
 */
export interface Migration {
  readonly from: number
  readonly to: number
  migrate(data: unknown, context: MigrationContext): unknown
}

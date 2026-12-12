import type { Migration } from '~/cv/migrations/migration'
import { v1ToV2 } from '~/cv/migrations/v1-to-v2'
import { v2ToV3 } from '~/cv/migrations/v2-to-v3'

/**
 * The ordered migration chain. To change the CV shape: add one step at the
 * end (from = last `to`, to = from + 1) and increase CURRENT_SCHEMA_VERSION.
 */
export const migrations: readonly Migration[] = [v1ToV2, v2ToV3]

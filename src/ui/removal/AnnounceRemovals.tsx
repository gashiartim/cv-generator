import { useCallback, type ReactNode } from 'react'
import type { Removal } from '~/ui/removal/removal'
import { RemovalReporterProvider } from '~/ui/removal/removal-reporter'
import { useAnnounce } from '~/ui/announcer'

/** The default handling of a delete: a screen reader message, for example "Entry deleted". */
export function AnnounceRemovals({ children }: { children: ReactNode }) {
  const announce = useAnnounce()
  const report = useCallback((removal: Removal) => announce(`${removal.noun} deleted`), [announce])
  return <RemovalReporterProvider report={report}>{children}</RemovalReporterProvider>
}

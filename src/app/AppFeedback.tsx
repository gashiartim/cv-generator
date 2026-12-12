import type { ReactNode } from 'react'
import { RemovalHost } from '~/app/removal-host'
import { AnnouncerProvider } from '~/ui/announcer'

/** The screen reader announcer and the delete handling, for every screen that works with saved CVs. */
export function AppFeedback({ children }: { children: ReactNode }) {
  return (
    <AnnouncerProvider>
      <RemovalHost>{children}</RemovalHost>
    </AnnouncerProvider>
  )
}

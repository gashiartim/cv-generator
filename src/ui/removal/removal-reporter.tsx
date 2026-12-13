import { createContext, useContext, type ReactNode } from 'react'
import type { Removal } from '~/ui/removal/removal'

/** Receives each delete of the editor lists (from `useReorderableList`). */
export type ReportRemoval = (removal: Removal) => void

/** With no provider (for example a field in a test), a delete is not reported. */
const RemovalReporterContext = createContext<ReportRemoval>(() => undefined)

export function RemovalReporterProvider({ report, children }: { report: ReportRemoval; children: ReactNode }) {
  return <RemovalReporterContext.Provider value={report}>{children}</RemovalReporterContext.Provider>
}

export function useReportRemoval(): ReportRemoval {
  return useContext(RemovalReporterContext)
}

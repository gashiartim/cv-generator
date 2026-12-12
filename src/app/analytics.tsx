import { createContext, useContext, useEffect, type ReactNode } from 'react'

/**
 * Analytics: cookieless counts of pages and named events (ADR 0001). The
 * interface takes only names from the fixed lists below, with no other data,
 * so no call can send CV content, a CV id or any free text. To count a new
 * event, append its name to `analyticsEvents`.
 */

/** The screens that a page view can name. A route name, never a URL (a URL can hold a CV id). */
export const analyticsPages = ['landing', 'cv-list', 'new-cv', 'editor'] as const
export type AnalyticsPage = (typeof analyticsPages)[number]

/** The events that the app counts. */
export const analyticsEvents = ['cv-created', 'pdf-exported', 'backup-exported', 'backup-imported'] as const
export type AnalyticsEvent = (typeof analyticsEvents)[number]

export interface Analytics {
  pageView(page: AnalyticsPage): void
  event(name: AnalyticsEvent): void
}

/** Counts nothing and sends nothing: the analytics when no tool is set in the build (`browser-analytics.ts`). */
export const noAnalytics: Analytics = {
  pageView: () => undefined,
  event: () => undefined,
}

const AnalyticsContext = createContext<Analytics>(noAnalytics)

/** Gives the analytics implementation to the app (the root route), or a fake to a test. */
export function AnalyticsProvider({ analytics, children }: { analytics: Analytics; children: ReactNode }) {
  return <AnalyticsContext.Provider value={analytics}>{children}</AnalyticsContext.Provider>
}

export function useAnalytics(): Analytics {
  return useContext(AnalyticsContext)
}

/** Counts one view of this screen when it mounts. It shows nothing. */
export function PageView({ page }: { page: AnalyticsPage }) {
  const analytics = useAnalytics()
  useEffect(() => {
    analytics.pageView(page)
  }, [analytics, page])
  return null
}

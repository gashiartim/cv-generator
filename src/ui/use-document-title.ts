import { useEffect } from 'react'

/** The page title of the app: "<page> | CraftCV". */
export function pageTitle(page: string): string {
  return `${page} | CraftCV`
}

/**
 * Sets the title of the page while the component shows, for a title that
 * depends on data the route does not have (for example the CV name). When it
 * unmounts it puts the old title back, but only if the title is still its
 * own: the title of the next route (from the route `head`) is never replaced.
 * The title is never sent to analytics (`src/app/umami-analytics.ts` sends a
 * fixed page path only).
 */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    const previous = document.title
    document.title = title
    return () => {
      if (document.title === title) document.title = previous
    }
  }, [title])
}

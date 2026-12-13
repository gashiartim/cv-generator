import { createContext, useContext, type ReactNode } from 'react'

/**
 * The product name of the Editor bar (a link to the landing page). The route
 * gives the link, so the editor does not depend on the route tree. With no
 * provider (for example in a test), the bar shows no product name.
 */
const SiteLinkContext = createContext<ReactNode>(null)

export function SiteLinkProvider({ link, children }: { link: ReactNode; children: ReactNode }) {
  return <SiteLinkContext.Provider value={link}>{children}</SiteLinkContext.Provider>
}

export function SiteLink() {
  return <>{useContext(SiteLinkContext)}</>
}

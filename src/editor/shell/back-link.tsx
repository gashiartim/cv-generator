import { createContext, useContext, type ReactNode } from 'react'

/**
 * The way back from the editor to the CV list. The route gives the link (a
 * router link), so the editor does not depend on the route tree. With no
 * provider (for example in a test), the editor shows no back link.
 */
const BackLinkContext = createContext<ReactNode>(null)

export function BackLinkProvider({ link, children }: { link: ReactNode; children: ReactNode }) {
  return <BackLinkContext.Provider value={link}>{children}</BackLinkContext.Provider>
}

export function BackLink() {
  return <>{useContext(BackLinkContext)}</>
}

import type { ComponentType, ReactNode } from 'react'

/**
 * The links of the CV list screens. The route gives them (router links), so
 * the CV list does not depend on the route tree.
 */
export type LinkProps = {
  className?: string
  children: ReactNode
}

export type CVLinkProps = LinkProps & {
  cvId: string
  tabIndex?: number
  'aria-hidden'?: boolean
}

/** A link to the editor of one CV. */
export type CVLinkComponent = ComponentType<CVLinkProps>

/** A link to another screen (the start screen, the CV list). */
export type ScreenLinkComponent = ComponentType<LinkProps>

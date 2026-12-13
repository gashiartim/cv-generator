import type { ComponentType, ReactNode } from 'react'

/** The link to the start screen (`/cvs/new`). The route gives it, so the landing module does not know the route tree. */
export type StartLinkComponent = ComponentType<{ className?: string; children: ReactNode }>

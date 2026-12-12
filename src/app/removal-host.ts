import type { ComponentType, ReactNode } from 'react'
import { AnnounceRemovals } from '~/ui/removal/AnnounceRemovals'

/**
 * The component that handles each delete in the app (editor lists, and the
 * CV list). It must provide a `RemovalReporterProvider`. To change what a
 * delete does (for example an "Undo" message), write a new provider
 * component and set it here.
 */
export const RemovalHost: ComponentType<{ children: ReactNode }> = AnnounceRemovals

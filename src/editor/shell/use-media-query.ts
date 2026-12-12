import { useSyncExternalStore } from 'react'

/** True while the media query matches. False on the server. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** The large-screen layout (Tailwind `lg`): the form and the Preview side by side. */
export const WIDE_SCREEN = '(min-width: 64rem)'

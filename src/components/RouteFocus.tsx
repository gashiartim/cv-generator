import { useRouter } from '@tanstack/react-router'
import { useEffect, useRef, type ReactNode } from 'react'
import { focusPageHeading } from '~/components/route-focus'

/**
 * The page content of every route. After a client-side navigation to another
 * path (not on the first load: the browser starts at the top of the page) the
 * focus goes to the heading of the new page (`focusPageHeading`).
 */
export function RouteFocus({ children }: { children: ReactNode }) {
  const router = useRouter()
  const content = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let stopFocus: (() => void) | null = null
    const unsubscribe = router.subscribe('onResolved', (event) => {
      if (!event.fromLocation || !event.pathChanged || !content.current) return
      stopFocus?.()
      stopFocus = focusPageHeading(content.current)
    })
    return () => {
      unsubscribe()
      stopFocus?.()
    }
  }, [router])

  return (
    <div ref={content} className="contents">
      {children}
    </div>
  )
}

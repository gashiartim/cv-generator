import { useCallback, useEffect, useRef, type RefObject } from 'react'

/**
 * Moves the focus after the next update of `trigger` (for example the list
 * after a delete): to the first element in the container that matches one of
 * the selectors, in order. Call the returned function before the update.
 */
export function useFocusAfterUpdate(
  containerRef: RefObject<HTMLElement | null>,
  trigger: unknown,
): (selectors: string[]) => void {
  const pending = useRef<string[] | null>(null)

  useEffect(() => {
    const selectors = pending.current
    const container = containerRef.current
    if (!selectors || !container) return
    for (const selector of selectors) {
      const target = container.querySelector<HTMLElement>(selector)
      if (target) {
        pending.current = null
        target.focus()
        return
      }
    }
  }, [trigger, containerRef])

  return useCallback((selectors: string[]) => {
    pending.current = selectors
  }, [])
}

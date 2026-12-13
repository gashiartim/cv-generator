import { useEffect, useState } from 'react'

/** True when the user asked the system for reduced motion. */
function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
}

/**
 * A crossfade between values: when `value` changes, `visible` goes false,
 * and after `durationMs` the new value is `shown` and `visible` is true again.
 * With reduced motion the new value shows at once. A change back during the
 * fade cancels it.
 */
export function useCrossfade<T>(value: T, durationMs: number): { shown: T; visible: boolean } {
  const [shown, setShown] = useState(value)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (Object.is(value, shown)) {
      setVisible(true)
      return
    }
    if (prefersReducedMotion()) {
      setShown(value)
      return
    }
    setVisible(false)
    const timer = setTimeout(() => {
      setShown(value)
      setVisible(true)
    }, durationMs)
    return () => clearTimeout(timer)
  }, [value, shown, durationMs])

  return { shown, visible }
}

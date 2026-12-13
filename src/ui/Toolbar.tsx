import { useLayoutEffect, useRef, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react'
import { rovingIndex } from '~/ui/roving-focus'

type ToolbarProps = {
  label: string
  className?: string
  children: ReactNode
}

/**
 * The ARIA toolbar pattern: the buttons in it are one Tab stop (roving
 * tabindex); Left, Right, Home and End move the focus between them. The Tab
 * stop is the button that had the focus last (the first one at the start).
 */
export function Toolbar({ label, className, children }: ToolbarProps) {
  const ref = useRef<HTMLDivElement>(null)
  const current = useRef(0)

  const buttons = () => [...(ref.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
  const indexOf = (list: HTMLButtonElement[], target: EventTarget) => list.findIndex((button) => button === target)

  function syncTabStops() {
    const list = buttons()
    if (current.current >= list.length) current.current = 0
    list.forEach((button, index) => {
      button.tabIndex = index === current.current ? 0 : -1
    })
  }

  // After each render: the buttons can change.
  useLayoutEffect(syncTabStops)

  function onFocus(event: FocusEvent<HTMLDivElement>) {
    const index = indexOf(buttons(), event.target)
    if (index < 0) return
    current.current = index
    syncTabStops()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const list = buttons()
    const index = indexOf(list, event.target)
    if (index < 0) return
    const next = rovingIndex(event.key, index, list.length)
    if (next === null) return
    event.preventDefault()
    list[next]?.focus()
  }

  return (
    <div ref={ref} role="toolbar" aria-label={label} className={className} onFocus={onFocus} onKeyDown={onKeyDown}>
      {children}
    </div>
  )
}

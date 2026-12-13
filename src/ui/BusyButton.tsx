import type { ButtonHTMLAttributes, MouseEvent, Ref } from 'react'

type BusyButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled' | 'aria-disabled'> & {
  /** While true, the button does nothing and looks busy, but it keeps the focus. */
  busy: boolean
  ref?: Ref<HTMLButtonElement>
}

/**
 * A button that is unavailable while its work runs. It uses `aria-disabled`,
 * not `disabled`: a focused button that becomes `disabled` loses the focus to
 * the page body (WCAG 2.4.3), so a keyboard or screen reader user would lose
 * their place. While busy, a click (or Enter, Space) does nothing, also a
 * form submit.
 */
export function BusyButton({ busy, onClick, className = '', type = 'button', ref, ...props }: BusyButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (busy) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      aria-disabled={busy || undefined}
      onClick={handleClick}
      className={`${className} aria-disabled:cursor-wait aria-disabled:opacity-70`}
    />
  )
}

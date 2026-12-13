// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { LegacyNoticeBanner } from '~/editor/shell/LegacyNoticeBanner'
import { AnnouncerProvider } from '~/ui/announcer'

afterEach(cleanup)

function Screen() {
  const heading = useRef<HTMLHeadingElement>(null)
  return (
    <AnnouncerProvider>
      <h1 ref={heading} tabIndex={-1}>
        My CV
      </h1>
      <LegacyNoticeBanner notice={{ tone: 'info', text: 'Your CV is here.' }} onClosed={() => heading.current?.focus()} />
    </AnnouncerProvider>
  )
}

describe('LegacyNoticeBanner', () => {
  it('announces its text one time through the announcer (not a live region with text at mount)', () => {
    render(<Screen />)
    expect(screen.getByRole('status').textContent).toBe('Your CV is here.')
    expect(screen.getAllByText('Your CV is here.')).toHaveLength(2)
  })

  it('Close removes it and the caller moves the focus (not lost to the body)', () => {
    render(<Screen />)
    const close = screen.getByRole('button', { name: 'Close message' })
    close.focus()
    fireEvent.click(close)
    expect(screen.queryByRole('button', { name: 'Close message' })).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'My CV' }))
  })
})

// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AnnouncerProvider } from '~/ui/announcer'
import type { Removal } from '~/ui/removal/removal'
import { useReportRemoval } from '~/ui/removal/removal-reporter'
import { UndoRemovals } from '~/ui/removal/UndoRemovals'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** A list of words with delete buttons; a delete reports a removal whose restore puts the word back. */
function Words({ restoreResult }: { restoreResult?: () => boolean | Promise<boolean> }) {
  const [words, setWords] = useState(['alpha', 'beta'])
  const report = useReportRemoval()
  function remove(word: string) {
    const index = words.indexOf(word)
    setWords((current) => current.filter((item) => item !== word))
    const removal: Removal = {
      noun: 'Word',
      index,
      restore: () => {
        if (restoreResult) return restoreResult()
        setWords((current) => [...current.slice(0, index), word, ...current.slice(index)])
        return true
      },
    }
    report(removal)
  }
  return (
    <div>
      <input aria-label="Note" />
      <ul>
        {words.map((word) => (
          <li key={word}>
            {word}
            <button type="button" onClick={() => remove(word)}>
              Delete {word}
            </button>
          </li>
        ))}
      </ul>
      <button type="button">Elsewhere</button>
    </div>
  )
}

function setup(props: Parameters<typeof Words>[0] = {}, subscribeToLeave?: (listener: () => void) => () => void) {
  render(
    <AnnouncerProvider>
      <UndoRemovals subscribeToLeave={subscribeToLeave}>
        <Words {...props} />
      </UndoRemovals>
    </AnnouncerProvider>,
  )
}

const announcement = () => screen.getByRole('status').textContent
const words = () => screen.getAllByRole('listitem').map((item) => item.firstChild?.textContent)
const region = () => screen.queryByRole('region', { name: 'Undo' })

async function remove(word: string) {
  const button = screen.getByRole('button', { name: `Delete ${word}` })
  button.focus()
  await act(async () => fireEvent.click(button))
}

describe('UndoRemovals', () => {
  it('after a delete shows "<noun> deleted" with Undo, announced one time', async () => {
    setup()
    await remove('alpha')
    expect(region()).not.toBeNull()
    expect(screen.getByText('Word deleted')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Undo' }).getAttribute('aria-keyshortcuts')).toBe('Control+Z Meta+Z')
    expect(announcement()).toBe('Word deleted. Undo is available.')
  })

  it('Undo puts the item back at its place, announces it, and gives the focus back', async () => {
    setup()
    await remove('alpha')
    const elsewhere = screen.getByRole('button', { name: 'Elsewhere' })
    elsewhere.focus()
    const undo = screen.getByRole('button', { name: 'Undo' })
    fireEvent.focus(undo, { relatedTarget: elsewhere })
    undo.focus()
    await act(async () => fireEvent.click(undo))
    expect(words()).toEqual(['alpha', 'beta'])
    expect(region()).toBeNull()
    expect(announcement()).toBe('Word restored')
    expect(document.activeElement).toBe(elsewhere)
  })

  it('Ctrl+Z or Command+Z outside a text field undoes; in a text field it does nothing here', async () => {
    setup()
    await remove('alpha')
    fireEvent.keyDown(screen.getByLabelText('Note'), { key: 'z', ctrlKey: true })
    expect(words()).toEqual(['beta'])
    await act(async () => fireEvent.keyDown(screen.getByRole('button', { name: 'Delete beta' }), { key: 'z', metaKey: true }))
    expect(words()).toEqual(['alpha', 'beta'])
    expect(announcement()).toBe('Word restored')
  })

  it('the shortcut does nothing (and does not block the key) when there is no message', async () => {
    setup()
    const event = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true })
    screen.getByRole('button', { name: 'Delete beta' }).dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('each removal is restored one time only; a new delete replaces the message (latest only)', async () => {
    setup()
    await remove('alpha')
    await remove('beta')
    expect(screen.getAllByText('Word deleted')).toHaveLength(1)
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Undo' })))
    expect(words()).toEqual(['beta'])
    await act(async () => fireEvent.keyDown(screen.getByRole('button', { name: 'Elsewhere' }), { key: 'z', ctrlKey: true }))
    expect(words()).toEqual(['beta'])
  })

  it.each([
    ['returns false', () => false],
    ['rejects', () => Promise.reject(new Error('storage'))],
  ])('says "could not be restored" when the restore %s', async (_name, restoreResult) => {
    setup({ restoreResult })
    await remove('alpha')
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Undo' })))
    expect(within(region()!).getByText('Word could not be restored')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
    expect(announcement()).toBe('Word could not be restored')
  })

  it('has no time limit: the message and the undo stay (WCAG 2.2.1)', async () => {
    vi.useFakeTimers()
    setup()
    await remove('alpha')
    act(() => vi.advanceTimersByTime(60 * 60 * 1000))
    expect(region()).not.toBeNull()
    await act(async () => fireEvent.keyDown(screen.getByRole('button', { name: 'Elsewhere' }), { key: 'z', ctrlKey: true }))
    expect(words()).toEqual(['alpha', 'beta'])
  })

  it('Ctrl+Z also undoes when the focus is on no element (the body)', async () => {
    setup()
    await remove('alpha')
    ;(document.activeElement as HTMLElement | null)?.blur()
    await act(async () => fireEvent.keyDown(document.body, { key: 'z', ctrlKey: true }))
    expect(words()).toEqual(['alpha', 'beta'])
  })

  it('Escape in the message and the Dismiss button close it with no restore', async () => {
    setup()
    await remove('alpha')
    fireEvent.keyDown(screen.getByRole('button', { name: 'Undo' }), { key: 'Escape' })
    expect(region()).toBeNull()
    await remove('beta')
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss message' }))
    expect(region()).toBeNull()
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })

  it('the shortcut works only while the message shows: after Dismiss or Escape, Ctrl+Z restores nothing', async () => {
    setup()
    const pressUndo = () => {
      const event = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true })
      screen.getByRole('button', { name: 'Elsewhere' }).dispatchEvent(event)
      return event
    }
    await remove('alpha')
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss message' }))
    await act(async () => void expect(pressUndo().defaultPrevented).toBe(false))
    expect(words()).toEqual(['beta'])

    await remove('beta')
    fireEvent.keyDown(screen.getByRole('button', { name: 'Undo' }), { key: 'Escape' })
    await act(async () => void pressUndo())
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
    expect(region()).toBeNull()
  })

  it('the shortcut does nothing after the user left for another place', async () => {
    let leave: () => void = () => undefined
    setup({}, (listener) => ((leave = listener), () => undefined))
    await remove('alpha')
    act(() => leave())
    await act(async () => fireEvent.keyDown(screen.getByRole('button', { name: 'Elsewhere' }), { key: 'z', ctrlKey: true }))
    expect(words()).toEqual(['beta'])
  })

  it('closes when the user leaves for another place', async () => {
    let leave: () => void = () => undefined
    const stop = vi.fn()
    setup({}, (listener) => ((leave = listener), stop))
    await remove('alpha')
    act(() => leave())
    expect(region()).toBeNull()
    cleanup()
    expect(stop).toHaveBeenCalled()
  })
})

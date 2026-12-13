// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createCV, updateContactDetails, type CV } from '~/cv'
import { sequentialIds } from '~/cv/testing/test-helpers'
import { DownloadPdfButton } from '~/preview/DownloadPdfButton'
import type { PdfPages, PdfReader } from '~/preview/pdf-pages'
import { useDebouncedValue } from '~/preview/use-debounced-value'
import { usePdfPages } from '~/preview/use-pdf-pages'
import { useRenderedPdf } from '~/preview/use-rendered-pdf'
import type { CVRenderer, PdfBytes } from '~/render'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

type Deferred<T> = { promise: Promise<T>; resolve: (value: T) => void; reject: (reason: unknown) => void }

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

/** A renderer whose results the test gives, one per call, in call order. */
function fakeRenderer() {
  const calls: Array<{ cv: CV; result: Deferred<PdfBytes> }> = []
  const renderer: CVRenderer = {
    render(cv) {
      const result = deferred<PdfBytes>()
      calls.push({ cv, result })
      return result.promise
    },
  }
  return { renderer, calls }
}

function fakeReader() {
  const calls: Array<{ bytes: PdfBytes; result: Deferred<PdfPages> }> = []
  const reader: PdfReader = {
    open(bytes) {
      const result = deferred<PdfPages>()
      calls.push({ bytes, result })
      return result.promise
    },
  }
  return { reader, calls }
}

function fakePages(pageCount: number): PdfPages {
  return { pageCount, rasterizePage: vi.fn(), destroy: vi.fn() }
}

const bytesOf = (...values: number[]) => new Uint8Array(values)

const cvNamed = (name: string) => updateContactDetails(createCV({ now: '2026-01-01T00:00:00.000Z', newId: sequentialIds() }), { name })

describe('useDebouncedValue', () => {
  it('gives the first value at once, and a new value only after the delay with no other change', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), { initialProps: { value: 'a' } })
    expect(result.current).toBe('a')

    rerender({ value: 'b' })
    act(() => void vi.advanceTimersByTime(200))
    rerender({ value: 'c' })
    act(() => void vi.advanceTimersByTime(200))
    expect(result.current).toBe('a')

    act(() => void vi.advanceTimersByTime(100))
    expect(result.current).toBe('c')
  })
})

describe('useRenderedPdf', () => {
  it('keeps the previous PDF while a new render runs', async () => {
    const { renderer, calls } = fakeRenderer()
    const v1 = cvNamed('One')
    const v2 = cvNamed('Two')
    const { result, rerender } = renderHook(({ cv }) => useRenderedPdf(cv, renderer), { initialProps: { cv: v1 } })

    await act(async () => calls[0]!.result.resolve(bytesOf(1)))
    expect(result.current).toMatchObject({ bytes: bytesOf(1), rendering: false })

    rerender({ cv: v2 })
    expect(result.current).toMatchObject({ bytes: bytesOf(1), rendering: true })
  })

  it('drops a slow render of an old CV that ends after the render of the new CV', async () => {
    const { renderer, calls } = fakeRenderer()
    const { result, rerender } = renderHook(({ cv }) => useRenderedPdf(cv, renderer), {
      initialProps: { cv: cvNamed('One') },
    })
    rerender({ cv: cvNamed('Two') })
    expect(calls).toHaveLength(2)

    await act(async () => calls[1]!.result.resolve(bytesOf(2)))
    await act(async () => calls[0]!.result.resolve(bytesOf(1)))

    expect(result.current.bytes).toEqual(bytesOf(2))
    expect(result.current.rendering).toBe(false)
  })

  it('reports a failed render and keeps the last good PDF', async () => {
    const { renderer, calls } = fakeRenderer()
    const { result, rerender } = renderHook(({ cv }) => useRenderedPdf(cv, renderer), {
      initialProps: { cv: cvNamed('One') },
    })
    await act(async () => calls[0]!.result.resolve(bytesOf(1)))
    rerender({ cv: cvNamed('Two') })
    await act(async () => calls[1]!.result.reject(new Error('layout failed')))

    expect(result.current.bytes).toEqual(bytesOf(1))
    expect(result.current.error?.message).toBe('layout failed')
  })
})

describe('usePdfPages', () => {
  it('keeps the previous pages until the new PDF is open, then frees the previous one', async () => {
    const { reader, calls } = fakeReader()
    const first = fakePages(1)
    const second = fakePages(2)
    const { result, rerender } = renderHook(({ bytes }) => usePdfPages(bytes, reader), {
      initialProps: { bytes: bytesOf(1) },
    })
    await act(async () => calls[0]!.result.resolve(first))
    expect(result.current.pages).toBe(first)

    rerender({ bytes: bytesOf(2) })
    expect(result.current.pages).toBe(first)
    expect(first.destroy).not.toHaveBeenCalled()

    await act(async () => calls[1]!.result.resolve(second))
    expect(result.current.pages).toBe(second)
    expect(first.destroy).toHaveBeenCalledTimes(1)
  })

  it('frees a PDF that opens after a newer one was asked for, and does not show it', async () => {
    const { reader, calls } = fakeReader()
    const stale = fakePages(1)
    const fresh = fakePages(3)
    const { result, rerender } = renderHook(({ bytes }) => usePdfPages(bytes, reader), {
      initialProps: { bytes: bytesOf(1) },
    })
    rerender({ bytes: bytesOf(2) })

    await act(async () => calls[1]!.result.resolve(fresh))
    await act(async () => calls[0]!.result.resolve(stale))

    expect(result.current.pages).toBe(fresh)
    expect(stale.destroy).toHaveBeenCalledTimes(1)
    expect(fresh.destroy).not.toHaveBeenCalled()
  })
})

describe('DownloadPdfButton', () => {
  it('saves the PDF with the file name from the person’s name', async () => {
    const save = vi.fn()
    const renderer: CVRenderer = { render: async () => bytesOf(7) }
    render(<DownloadPdfButton cv={cvNamed('Jane Doe')} renderer={renderer} save={save} />)

    await act(async () => fireEvent.click(screen.getByRole('button')))

    expect(save).toHaveBeenCalledWith(bytesOf(7), 'Jane-Doe-CV.pdf')
  })

  it('shows a plain alert when the render fails (the detail goes to the console), and works again', async () => {
    const save = vi.fn()
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const renderer: CVRenderer = { render: async () => Promise.reject(new Error('no fonts')) }
    render(<DownloadPdfButton cv={cvNamed('Jane Doe')} renderer={renderer} save={save} />)

    await act(async () => fireEvent.click(screen.getByRole('button')))

    expect(screen.getByRole('alert').textContent).toBe('The PDF could not be made: Try again. If it fails again, reload the page.')
    expect(log).toHaveBeenCalledWith(new Error('no fonts'))
    expect(screen.getByRole('button').getAttribute('aria-disabled')).toBeNull()
    expect(save).not.toHaveBeenCalled()
    log.mockRestore()
  })

  it('keeps the focus on the button while the PDF is made (aria-disabled, not disabled)', async () => {
    let finish: (bytes: PdfBytes) => void = () => undefined
    const renderer: CVRenderer = { render: () => new Promise((resolve) => (finish = resolve)) }
    const save = vi.fn()
    render(<DownloadPdfButton cv={cvNamed('Jane Doe')} renderer={renderer} save={save} />)
    const button = screen.getByRole('button')
    button.focus()
    await act(async () => fireEvent.click(button))
    expect(button.textContent).toBe('Preparing PDF…')
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect((button as HTMLButtonElement).disabled).toBe(false)
    expect(document.activeElement).toBe(button)
    await act(async () => fireEvent.click(button))
    await act(async () => finish(bytesOf(1)))
    expect(save).toHaveBeenCalledTimes(1)
  })
})

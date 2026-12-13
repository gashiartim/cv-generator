// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest'
import { focusPageHeading } from '~/components/route-focus'

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

function page(html: string) {
  const root = document.createElement('div')
  root.innerHTML = html
  document.body.append(root)
  return root
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('focusPageHeading (focus after a client-side navigation)', () => {
  it('focuses the h1 of the new page, which then can take the focus by script only', () => {
    const root = page('<main><h1>Your CVs</h1><button>New CV</button></main>')
    const stop = focusPageHeading(root)
    const heading = root.querySelector('h1')!
    expect(document.activeElement).toBe(heading)
    expect(heading.getAttribute('tabindex')).toBe('-1')
    stop()
  })

  it('moves the focus away from the link that was used, also when it is still in the page', () => {
    const root = page('<main><h1>Old page</h1><a href="/cvs">Your CVs</a></main>')
    root.querySelector('a')!.focus()
    const stop = focusPageHeading(root)
    expect(document.activeElement).toBe(root.querySelector('h1'))
    stop()
  })

  it('follows the heading while the page loads in steps (loading screen, then the screen)', async () => {
    const root = page('<main><h1>Opening your CVs…</h1></main>')
    const stop = focusPageHeading(root)
    root.innerHTML = '<main><h1>Example CV</h1></main>'
    await flush()
    expect(document.activeElement).toBe(root.querySelector('h1'))
    stop()
  })

  it('does not take the focus from the page when a feature has focused one of its elements', async () => {
    const root = page('<main><h1>Loading</h1></main>')
    const stop = focusPageHeading(root)
    root.innerHTML = '<main><h1>Rename</h1><input aria-label="CV name" /></main>'
    root.querySelector('input')!.focus()
    await flush()
    expect(document.activeElement).toBe(root.querySelector('input'))
    root.innerHTML = '<main><h1>Later</h1></main>'
    await flush()
    expect(document.activeElement).not.toBe(root.querySelector('h1'))
    stop()
  })

  it('stops at the first key press of the user', async () => {
    const root = page('<main><h1>First</h1></main>')
    focusPageHeading(root)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    root.innerHTML = '<main><h1>Second</h1></main>'
    await flush()
    expect(document.activeElement).not.toBe(root.querySelector('h1'))
  })

  it('waits for a page with no heading yet, and stops after the wait time', async () => {
    const root = page('<main></main>')
    focusPageHeading(root, { waitMs: 1 })
    await new Promise((resolve) => setTimeout(resolve, 10))
    root.innerHTML = '<main><h1>Too late</h1></main>'
    await flush()
    expect(document.activeElement).toBe(document.body)
  })
})

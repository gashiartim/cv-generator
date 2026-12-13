/** How long the new page may take to show its heading (loading screens, storage). */
const WAIT_MS = 5_000

/**
 * After a client-side navigation, moves the focus to the heading (`h1`) of
 * the new page, so a keyboard user starts at the top of the new page and a
 * screen reader reads its name (WCAG 2.4.3). The page content may come in
 * steps (a loading screen, then the screen): while the user does nothing,
 * the focus follows the heading that shows now. It never takes the focus
 * from the page: when a feature of the page has put the focus on one of its
 * own elements (for example a field that opens with the focus), it stops.
 * The element that had the focus when it starts (the link that was used)
 * does not count as the page's focus.
 * It also stops at the first key press or pointer press of the user, and
 * after `WAIT_MS`. Returns the function that stops it.
 */
export function focusPageHeading(root: HTMLElement, { waitMs = WAIT_MS }: { waitMs?: number } = {}): () => void {
  const doc = root.ownerDocument
  const view = doc.defaultView
  let heading: HTMLElement | null = null
  let stopped = false
  /** The element that had the focus when the navigation ended: the link that was used, often of the old page. */
  const before = doc.activeElement

  /** The new page (not this function) has put the focus on one of its own elements. */
  function pageHasFocus(): boolean {
    const active = doc.activeElement
    return active !== null && active !== doc.body && active !== heading && active !== before && root.contains(active)
  }

  function update() {
    if (stopped) return
    if (pageHasFocus()) return stop()
    if (heading?.isConnected && doc.activeElement === heading) return
    const next = root.querySelector<HTMLElement>('main h1') ?? root.querySelector<HTMLElement>('h1')
    if (!next) return
    if (!next.hasAttribute('tabindex')) next.setAttribute('tabindex', '-1')
    heading = next
    next.focus({ preventScroll: true })
  }

  const observer = view ? new view.MutationObserver(update) : null
  observer?.observe(root, { childList: true, subtree: true })
  const timer = view?.setTimeout(stop, waitMs)
  doc.addEventListener('keydown', stop, true)
  doc.addEventListener('pointerdown', stop, true)
  update()

  function stop() {
    if (stopped) return
    stopped = true
    observer?.disconnect()
    if (timer !== undefined) view?.clearTimeout(timer)
    doc.removeEventListener('keydown', stop, true)
    doc.removeEventListener('pointerdown', stop, true)
  }
  return stop
}

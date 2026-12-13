import { hasPrivacySignal, type PrivacySignals } from '~/app/privacy-signal'
import type { UmamiLoader, UmamiSettings, UmamiTrack } from '~/app/umami-analytics'

/** The parts of the browser that the loader uses. */
export type UmamiScriptHost = {
  document: { createElement(tag: 'script'): HTMLScriptElement; head: { append(node: Node): void } }
  window: { umami?: { track?: unknown } }
  navigator: PrivacySignals | undefined
}

/**
 * The attributes of the tracker script (Umami tracker, `src/tracker/index.ts`):
 * no automatic page views, history hooks or click tracking
 * (`data-auto-track="false"`), and the tracker's own Do Not Track check
 * (`data-do-not-track="true"`). Error and performance reports stay off (their default).
 */
export function umamiScriptAttributes(settings: UmamiSettings): Record<string, string> {
  return {
    'data-website-id': settings.websiteId,
    'data-auto-track': 'false',
    'data-do-not-track': 'true',
  }
}

/**
 * Adds the tracker script to the page, async (it never blocks the render).
 * It loads nothing when the browser sends a privacy signal. A failed load
 * removes the script and gives null; it logs nothing.
 */
export function createUmamiScriptLoader(host: () => UmamiScriptHost): UmamiLoader {
  return (settings) =>
    new Promise((resolve) => {
      const { document, window, navigator } = host()
      if (hasPrivacySignal(navigator)) return resolve(null)
      const script = document.createElement('script')
      script.async = true
      script.src = settings.src
      script.referrerPolicy = 'no-referrer'
      for (const [name, value] of Object.entries(umamiScriptAttributes(settings))) script.setAttribute(name, value)
      script.addEventListener('load', () => {
        const track = window.umami?.track
        resolve(typeof track === 'function' ? (track.bind(window.umami) as UmamiTrack) : null)
      })
      script.addEventListener('error', () => {
        script.remove()
        resolve(null)
      })
      document.head.append(script)
    })
}

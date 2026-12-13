import type { Analytics, AnalyticsEvent, AnalyticsPage } from '~/app/analytics'

/**
 * Analytics with a self-hosted Umami server. It sends only what this file
 * builds: the website id, the host name of the site, and the fixed page path
 * or the fixed event name. No URL of the browser, no title, no referrer, no
 * screen size, no language and no event data.
 */

/** Where the tracker script is and which Umami website counts. */
export type UmamiSettings = { src: string; websiteId: string }

/** The build settings. Analytics is on only when both values are present. */
export type UmamiEnv = { VITE_UMAMI_SRC?: string; VITE_UMAMI_WEBSITE_ID?: string }

export function readUmamiSettings(env: UmamiEnv): UmamiSettings | null {
  const src = env.VITE_UMAMI_SRC?.trim() ?? ''
  const websiteId = env.VITE_UMAMI_WEBSITE_ID?.trim() ?? ''
  return src && websiteId ? { src, websiteId } : null
}

/** The body that the tracker sends. With an object argument, `umami.track` sends that object as it is. */
export type UmamiPayload =
  | { website: string; hostname: string; url: `/${AnalyticsPage}` }
  | { website: string; hostname: string; name: AnalyticsEvent }

/** `umami.track(payload)` of the tracker script. */
export type UmamiTrack = (payload: UmamiPayload) => unknown

/** Loads the tracker. It gives null when it does not load (failed, blocked, or a privacy signal). */
export type UmamiLoader = (settings: UmamiSettings) => Promise<UmamiTrack | null>

export function umamiPageView(settings: UmamiSettings, hostname: string, page: AnalyticsPage): UmamiPayload {
  return { website: settings.websiteId, hostname, url: `/${page}` }
}

export function umamiEvent(settings: UmamiSettings, hostname: string, name: AnalyticsEvent): UmamiPayload {
  return { website: settings.websiteId, hostname, name }
}

/** Calls made before the tracker is loaded wait, up to this count. */
const MAX_WAITING = 20

/**
 * The Umami implementation of `Analytics`. The first call loads the tracker
 * (the first call comes from an effect, so after the first render). Calls
 * wait until it is loaded; when it does not load, they are dropped and
 * nothing more is tried. A failure is silent: analytics never breaks the app.
 */
export function createUmamiAnalytics({
  settings,
  hostname,
  load,
}: {
  settings: UmamiSettings
  hostname: () => string
  load: UmamiLoader
}): Analytics {
  let state: 'idle' | 'loading' | 'failed' | UmamiTrack = 'idle'
  const waiting: UmamiPayload[] = []

  function send(track: UmamiTrack, payload: UmamiPayload) {
    try {
      void Promise.resolve(track(payload)).catch(() => undefined)
    } catch {
      // The tracker failed: count nothing.
    }
  }

  function start() {
    state = 'loading'
    void Promise.resolve()
      .then(() => load(settings))
      .catch(() => null)
      .then((track) => {
        state = track ?? 'failed'
        for (const payload of waiting.splice(0)) if (track) send(track, payload)
      })
  }

  function count(payload: UmamiPayload) {
    if (typeof state === 'function') return send(state, payload)
    if (state === 'failed') return
    if (waiting.length < MAX_WAITING) waiting.push(payload)
    if (state === 'idle') start()
  }

  return {
    pageView: (page) => count(umamiPageView(settings, hostname(), page)),
    event: (name) => count(umamiEvent(settings, hostname(), name)),
  }
}

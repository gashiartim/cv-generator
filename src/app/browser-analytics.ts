import { noAnalytics, type Analytics } from '~/app/analytics'
import { createUmamiScriptLoader, type UmamiScriptHost } from '~/app/browser-umami-script'
import { createUmamiAnalytics, readUmamiSettings, type UmamiEnv, type UmamiLoader } from '~/app/umami-analytics'

/**
 * Selects the analytics of the app from the build settings: Umami when
 * `VITE_UMAMI_SRC` and `VITE_UMAMI_WEBSITE_ID` are both set, else the no-op
 * (no script, no request).
 */
export function selectAnalytics(env: UmamiEnv, load: UmamiLoader, hostname: () => string): Analytics {
  const settings = readUmamiSettings(env)
  return settings ? createUmamiAnalytics({ settings, hostname, load }) : noAnalytics
}

/** The browser globals, read on the first call only (never on the server: calls come from effects). */
function browserHost(): UmamiScriptHost {
  return { document, window: window as UmamiScriptHost['window'], navigator }
}

export const browserAnalytics: Analytics = selectAnalytics(
  import.meta.env,
  createUmamiScriptLoader(browserHost),
  () => location.hostname,
)

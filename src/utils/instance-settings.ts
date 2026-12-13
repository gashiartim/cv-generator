/**
 * The settings of one Instance (GLOSSARY.md): its site address and the
 * optional author. They are build settings (`VITE_*`), as the analytics
 * settings are. Pure: no `import.meta.env`, no `process`, no import, so the
 * app edge (`instance.ts`) and the Vite config read them with the same rules.
 */

/** The build settings of an instance. */
export type InstanceEnv = {
  VITE_SITE_URL?: string
  VITE_SITE_AUTHOR_NAME?: string
  VITE_SITE_AUTHOR_URL?: string
}

/** Who made the instance, for the author meta tag and the JSON-LD. */
export type SiteAuthor = { name: string; url?: string }

export type InstanceSettings = {
  /** The absolute http(s) address of the site root, with no trailing slash. */
  siteUrl: string
  /** Null when `VITE_SITE_AUTHOR_NAME` is not set: no author tag and no author in the JSON-LD. */
  author: SiteAuthor | null
}

export type InstanceSettingsResult = { ok: true; settings: InstanceSettings } | { ok: false; message: string }

/** The site address when `VITE_SITE_URL` is not set and no build needs it (dev server, tests). */
export const LOCAL_SITE_URL = 'http://localhost:3000'

const SITE_URL_EXAMPLE = 'VITE_SITE_URL=https://cv.example.org'

/**
 * Reads the settings. `requireSiteUrl` is true for every build: then
 * a missing `VITE_SITE_URL` is an error; else the address is `LOCAL_SITE_URL`.
 * A value that is set but not valid is always an error.
 */
export function readInstanceSettings(env: InstanceEnv, { requireSiteUrl }: { requireSiteUrl: boolean }): InstanceSettingsResult {
  const rawSiteUrl = clean(env.VITE_SITE_URL)
  if (!rawSiteUrl && requireSiteUrl) {
    return {
      ok: false,
      message: `VITE_SITE_URL is not set. A build needs the site address of the instance: set it to the absolute http(s) URL of the site root, for example ${SITE_URL_EXAMPLE}.`,
    }
  }
  const siteUrl = rawSiteUrl ? siteRoot(rawSiteUrl) : LOCAL_SITE_URL
  if (!siteUrl) {
    return {
      ok: false,
      message: `VITE_SITE_URL is not valid: "${rawSiteUrl}". Set it to the absolute http(s) URL of the site root, with no path, query or fragment, for example ${SITE_URL_EXAMPLE}.`,
    }
  }

  const authorName = clean(env.VITE_SITE_AUTHOR_NAME)
  const rawAuthorUrl = clean(env.VITE_SITE_AUTHOR_URL)
  const authorUrl = rawAuthorUrl ? httpUrl(rawAuthorUrl) : undefined
  if (authorUrl === null) {
    return {
      ok: false,
      message: `VITE_SITE_AUTHOR_URL is not valid: "${rawAuthorUrl}". Set it to an absolute http(s) URL with no user name or password, for example VITE_SITE_AUTHOR_URL=https://example.org, or leave it out.`,
    }
  }

  const author = authorName ? { name: authorName, ...(authorUrl ? { url: authorUrl } : {}) } : null
  return { ok: true, settings: { siteUrl, author } }
}

function clean(value: string | undefined): string {
  return value?.trim() ?? ''
}

/** An absolute http(s) URL, or null. */
function parseHttpUrl(value: string): URL | null {
  if (!URL.canParse(value)) return null
  const url = new URL(value)
  return url.protocol === 'http:' || url.protocol === 'https:' ? url : null
}

/** An absolute http(s) URL with no user name or password, or null. */
function httpUrl(value: string): string | null {
  const url = parseHttpUrl(value)
  return url && !url.username && !url.password ? url.href : null
}

/** The origin of a site-root URL (no credentials, path, query or fragment), or null. The app is served at the root. */
function siteRoot(value: string): string | null {
  const url = parseHttpUrl(value)
  if (!url || url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null
  return url.origin
}

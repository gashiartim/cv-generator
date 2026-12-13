/**
 * URL checks for stored and imported data (ADR 0001: the app makes no request
 * that a CV file controls).
 */
const ALLOWED_LINK_SCHEMES = ['http:', 'https:', 'mailto:']
const SCHEME = /^([a-z][a-z0-9+.-]*:)/i
/** The browser URL parser removes ASCII tab and newline anywhere in the URL. */
const TAB_OR_NEWLINE = /[\t\n\r]/g
/** ...and C0 control characters and spaces at the start and the end. */
const EDGE_CONTROL_OR_SPACE = /^[\u0000-\u0020]+|[\u0000-\u0020]+$/g
const CONTROL = /[\u0000-\u001f\u007f]/

function schemeOf(url: string): string | undefined {
  return url.match(SCHEME)?.[1]?.toLowerCase()
}

/**
 * True for http, https and mailto URLs, and for text with no scheme (for
 * example "jane.dev"), which the user can type as a link. The scheme is read
 * as a browser reads it ("java\tscript:" is "javascript:"). A URL with a
 * control character inside is never safe. The check is strict: a scheme
 * after other leading white space ("\u00a0javascript:") is checked too.
 */
export function isSafeLinkUrl(url: string): boolean {
  const parsed = url.replace(TAB_OR_NEWLINE, '').replace(EDGE_CONTROL_OR_SPACE, '')
  if (CONTROL.test(parsed)) return false
  return [schemeOf(parsed), schemeOf(parsed.trim())].every(
    (scheme) => scheme === undefined || ALLOWED_LINK_SCHEMES.includes(scheme),
  )
}

const IMAGE_DATA_URL = /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*$/i

/** True only for an inline PNG, JPEG or WebP image, so the photo never loads a remote file. */
export function isSafeImageDataUrl(url: string): boolean {
  return IMAGE_DATA_URL.test(url)
}

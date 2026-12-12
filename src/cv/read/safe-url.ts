/**
 * URL checks for stored and imported data (ADR 0001: the app makes no request
 * that a CV file controls).
 */
const ALLOWED_LINK_SCHEMES = ['http:', 'https:', 'mailto:']
const SCHEME = /^([a-z][a-z0-9+.-]*:)/i

/**
 * True for http, https and mailto URLs, and for text with no scheme (for
 * example "jane.dev"), which the user can type as a link.
 */
export function isSafeLinkUrl(url: string): boolean {
  const scheme = url.trim().match(SCHEME)?.[1]?.toLowerCase()
  return scheme === undefined || ALLOWED_LINK_SCHEMES.includes(scheme)
}

const IMAGE_DATA_URL = /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*$/i

/** True only for an inline PNG, JPEG or WebP image, so the photo never loads a remote file. */
export function isSafeImageDataUrl(url: string): boolean {
  return IMAGE_DATA_URL.test(url)
}

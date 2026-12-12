import { isSafeLinkUrl, type Link } from '~/cv'

/**
 * The href of a link in the PDF. A URL with no scheme gets https, so that the
 * PDF link works. An unsafe URL (for example `javascript:`) gives '' (no link):
 * the readers of `~/cv` remove such URLs already, and this is the second check,
 * the one place on the render side.
 */
export function linkHref(url: string): string {
  const trimmed = url.trim()
  if (trimmed === '' || !isSafeLinkUrl(trimmed)) return ''
  return /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`
}

/** The link of an entry (project, certificate, publication URL), or undefined when there is no safe URL. */
export function entryLink(url: string): { href: string; text: string } | undefined {
  const href = linkHref(url)
  return href ? { href, text: displayUrl(url) } : undefined
}

/** The URL without scheme, "www." and a trailing slash: "github.com/jane". */
export function displayUrl(url: string): string {
  return url
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '')
}

/** The text of a contact link: its label, or the short URL when there is no label. */
export function linkText(link: Pick<Link, 'url' | 'label'>): string {
  return link.label.trim() || displayUrl(link.url)
}

export function emailHref(email: string): string {
  return `mailto:${email.trim()}`
}

export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

/** A DOI as a link: "10.1000/xyz" becomes "https://doi.org/10.1000/xyz". */
export function doiHref(doi: string): string {
  const trimmed = doi.trim()
  if (trimmed === '') return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://doi.org/${trimmed.replace(/^doi:\s*/i, '')}`
}

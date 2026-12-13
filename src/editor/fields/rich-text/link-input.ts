import { isSafeLinkUrl } from '~/cv'

/**
 * The input rule of the link form: a safe link URL (the one rule of `~/cv`)
 * that is not empty and has no space in it, so a typing error is shown to
 * the user before the link is made.
 */
export function isValidLinkInput(url: string): boolean {
  const trimmed = url.trim()
  return trimmed !== '' && !/\s/.test(trimmed) && isSafeLinkUrl(trimmed)
}

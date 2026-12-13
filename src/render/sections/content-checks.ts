import { isRichTextEmpty, type Bullet, type RichText } from '~/cv'

export function hasText(...values: readonly string[]): boolean {
  return values.some((value) => value.trim() !== '')
}

export function filledBullets(bullets: readonly Bullet[]): Bullet[] {
  return bullets.filter((bullet) => !isRichTextEmpty(bullet.text))
}

/** True when the paragraph or a bullet has text. */
export function hasEntryText(entry: { paragraph: RichText; bullets: readonly Bullet[] }): boolean {
  return !isRichTextEmpty(entry.paragraph) || filledBullets(entry.bullets).length > 0
}

/** The items to show: empty entries (for example a just-added, blank entry) are left out. */
export function filledEntries<Entry>(entries: readonly Entry[], isFilled: (entry: Entry) => boolean): Entry[] {
  return entries.filter(isFilled)
}

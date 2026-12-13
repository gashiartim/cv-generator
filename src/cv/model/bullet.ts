import type { IdFactory } from '~/cv/model/id'
import type { RichText } from '~/cv/model/rich-text'

export type Bullet = {
  id: string
  text: RichText
}

/**
 * True when the bullet has no content of any kind: no text other than
 * spaces, and no link (a link URL is content, also with a blank label).
 * Deleting such a bullet loses nothing (no undo needed).
 */
export function isBulletEmpty(bullet: Pick<Bullet, 'text'>): boolean {
  return bullet.text.every((span) => span.text.trim() === '' && !span.href)
}

export function createBullet(newId: IdFactory, text: RichText = []): Bullet {
  return { id: newId(), text }
}

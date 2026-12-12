import type { IdFactory } from '~/cv/model/id'
import type { RichText } from '~/cv/model/rich-text'

export type Bullet = {
  id: string
  text: RichText
}

export function createBullet(newId: IdFactory, text: RichText = []): Bullet {
  return { id: newId(), text }
}

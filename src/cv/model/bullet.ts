import { createId } from '~/cv/model/id'
import type { RichText } from '~/cv/model/rich-text'

export type Bullet = {
  id: string
  text: RichText
}

export function createBullet(text: RichText = []): Bullet {
  return { id: createId(), text }
}

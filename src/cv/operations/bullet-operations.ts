import { createBullet, type Bullet } from '~/cv/model/bullet'
import type { CV } from '~/cv/model/cv'
import type { IdFactory } from '~/cv/model/id'
import type { RichText } from '~/cv/model/rich-text'
import { mapEntries } from '~/cv/operations/entry-operations'
import { append, insertAt, moveById, removeById, replaceById } from '~/cv/operations/list'
import { patch } from '~/cv/operations/patch'
import type { WithId } from '~/cv/sections/section-definition'

type EntryWithBullets = WithId & { bullets: Bullet[] }

function hasBullets(entry: WithId): entry is EntryWithBullets {
  return Array.isArray((entry as { bullets?: unknown }).bullets)
}

/**
 * Changes the bullets of one entry. Nothing changes when the entry does not
 * exist or has no bullets (for example a language entry).
 */
function mapBullets(cv: CV, sectionId: string, entryId: string, update: (bullets: Bullet[]) => Bullet[]): CV {
  return mapEntries(cv, sectionId, (entries) =>
    replaceById(entries, entryId, (entry) => {
      if (!hasBullets(entry)) return entry
      return patch(entry, { bullets: update(entry.bullets) })
    }),
  )
}

export function addBullet(cv: CV, newId: IdFactory, sectionId: string, entryId: string, text: RichText = []): CV {
  return mapBullets(cv, sectionId, entryId, (bullets) => append(bullets, createBullet(newId, text)))
}

export function updateBullet(cv: CV, sectionId: string, entryId: string, bulletId: string, text: RichText): CV {
  return mapBullets(cv, sectionId, entryId, (bullets) =>
    replaceById(bullets, bulletId, (bullet) => patch(bullet, { text })),
  )
}

export function removeBullet(cv: CV, sectionId: string, entryId: string, bulletId: string): CV {
  return mapBullets(cv, sectionId, entryId, (bullets) => removeById(bullets, bulletId))
}

export function moveBullet(cv: CV, sectionId: string, entryId: string, bulletId: string, toIndex: number): CV {
  return mapBullets(cv, sectionId, entryId, (bullets) => moveById(bullets, bulletId, toIndex))
}

/** Puts a bullet back at index, for example to undo a delete. */
export function insertBullet(cv: CV, sectionId: string, entryId: string, bullet: Bullet, index: number): CV {
  return mapBullets(cv, sectionId, entryId, (bullets) => insertAt(bullets, bullet, index))
}

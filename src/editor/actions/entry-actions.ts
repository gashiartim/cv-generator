import { useMemo } from 'react'
import {
  addBullet,
  addEntry,
  insertBullet,
  insertEntry,
  moveBullet,
  moveEntry,
  removeBullet,
  removeEntry,
  updateBullet,
  updateEntry,
  type EntryListSectionType,
  type EntryPatch,
  type Bullet,
  type CV,
  type RichText,
} from '~/cv'
import { removeItem, type Removal } from '~/editor/removal/remove-item'
import { useEditCV } from '~/editor/state/editor-store-context'

/** The editor actions on entries and bullets. Each delete returns what it removed (see `Removal`). */

function entriesIn(cv: CV, sectionId: string): ReadonlyArray<{ id: string }> {
  const content = cv.sections.find((section) => section.id === sectionId)?.content
  return content && 'entries' in content ? content.entries : []
}

function bulletsIn(cv: CV, sectionId: string, entryId: string): readonly Bullet[] {
  const entry = entriesIn(cv, sectionId).find((item) => item.id === entryId)
  return entry && 'bullets' in entry && Array.isArray(entry.bullets) ? (entry.bullets as Bullet[]) : []
}

export type EntryListActions = {
  /** Adds an empty entry at the end and returns its id. */
  add(): string | undefined
  remove(entryId: string): Removal | null
  move(entryId: string, toIndex: number): void
}

/** `noun` names the entry in the `Removal`, for example "Skill group". */
export function useEntryListActions(sectionId: string, noun = 'Entry'): EntryListActions {
  const edit = useEditCV()
  return useMemo(
    () => ({
      add: () => edit((cv, newId) => addEntry(cv, newId, sectionId)).createdIds[0],
      remove: (entryId) =>
        removeItem(edit, entryId, {
          noun,
          listOf: (cv) => entriesIn(cv, sectionId),
          remove: (cv) => removeEntry(cv, sectionId, entryId),
          restore: (entry, index) => (cv) => insertEntry(cv, sectionId, entry, index),
        }),
      move: (entryId, toIndex) => void edit((cv) => moveEntry(cv, sectionId, entryId, toIndex)),
    }),
    [edit, sectionId, noun],
  )
}

/** Changes fields of entries of one section. The type sets which fields the changes can have. */
export function useEntryUpdate<Type extends EntryListSectionType>(
  sectionId: string,
  type: Type,
): (entryId: string, changes: EntryPatch<Type>) => void {
  const edit = useEditCV()
  return useMemo(
    () => (entryId: string, changes: EntryPatch<Type>) =>
      void edit((cv) => updateEntry(cv, sectionId, type, entryId, changes)),
    [edit, sectionId, type],
  )
}

export type BulletActions = {
  /** Adds an empty bullet at this index and returns its id. */
  add(atIndex: number): string | undefined
  update(bulletId: string, text: RichText): void
  remove(bulletId: string): Removal | null
  move(bulletId: string, toIndex: number): void
}

export function useBulletActions(sectionId: string, entryId: string): BulletActions {
  const edit = useEditCV()
  return useMemo(
    () => ({
      add: (atIndex) =>
        edit((cv, newId) => {
          let bulletId = ''
          const added = addBullet(cv, () => (bulletId = newId()), sectionId, entryId)
          return moveBullet(added, sectionId, entryId, bulletId, atIndex)
        }).createdIds[0],
      update: (bulletId, text) => void edit((cv) => updateBullet(cv, sectionId, entryId, bulletId, text)),
      remove: (bulletId) =>
        removeItem(edit, bulletId, {
          noun: 'Bullet',
          listOf: (cv) => bulletsIn(cv, sectionId, entryId),
          remove: (cv) => removeBullet(cv, sectionId, entryId, bulletId),
          restore: (bullet, index) => (cv) => insertBullet(cv, sectionId, entryId, bullet, index),
        }),
      move: (bulletId, toIndex) => void edit((cv) => moveBullet(cv, sectionId, entryId, bulletId, toIndex)),
    }),
    [edit, sectionId, entryId],
  )
}

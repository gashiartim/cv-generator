import { useMemo } from 'react'
import {
  addBullet,
  addEntry,
  moveBullet,
  moveEntry,
  removeBullet,
  removeEntry,
  updateBullet,
  updateEntry,
  type EntryListSectionType,
  type EntryPatch,
  type RichText,
} from '~/cv'
import { useEditCV } from '~/editor/state/editor-store-context'

/**
 * The editor actions on entries and bullets. Each delete of the editor goes
 * through these hooks, so an undo message (#17) is added here, in one place.
 */

export type EntryListActions = {
  /** Adds an empty entry at the end and returns its id. */
  add(): string | undefined
  remove(entryId: string): void
  move(entryId: string, toIndex: number): void
}

export function useEntryListActions(sectionId: string): EntryListActions {
  const edit = useEditCV()
  return useMemo(
    () => ({
      add: () => edit((cv, newId) => addEntry(cv, newId, sectionId)).createdIds[0],
      remove: (entryId) => void edit((cv) => removeEntry(cv, sectionId, entryId)),
      move: (entryId, toIndex) => void edit((cv) => moveEntry(cv, sectionId, entryId, toIndex)),
    }),
    [edit, sectionId],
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
  remove(bulletId: string): void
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
      remove: (bulletId) => void edit((cv) => removeBullet(cv, sectionId, entryId, bulletId)),
      move: (bulletId, toIndex) => void edit((cv) => moveBullet(cv, sectionId, entryId, bulletId, toIndex)),
    }),
    [edit, sectionId, entryId],
  )
}

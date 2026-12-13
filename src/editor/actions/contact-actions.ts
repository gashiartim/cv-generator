import { useMemo } from 'react'
import {
  addLink,
  insertLink,
  moveLink,
  removeLink,
  updateContactDetails,
  updateLink,
  type ContactFields,
  type Link,
} from '~/cv'
import { removeItem, type Removal } from '~/editor/removal/remove-item'
import { useEditCV } from '~/editor/state/editor-store-context'

export type ContactActions = {
  update(changes: Partial<ContactFields>): void
  /** Adds an empty link at the end and returns its id. */
  addLink(): string | undefined
  updateLink(linkId: string, changes: Partial<Omit<Link, 'id'>>): void
  removeLink(linkId: string): Removal | null
  moveLink(linkId: string, toIndex: number): void
}

/** The editor actions on the contact details. */
export function useContactActions(): ContactActions {
  const edit = useEditCV()
  return useMemo(
    () => ({
      update: (changes) => void edit((cv) => updateContactDetails(cv, changes)),
      addLink: () => edit((cv, newId) => addLink(cv, newId)).createdIds[0],
      updateLink: (linkId, changes) => void edit((cv) => updateLink(cv, linkId, changes)),
      removeLink: (linkId) =>
        removeItem(edit, linkId, {
          noun: 'Link',
          listOf: (cv) => cv.contactDetails.links,
          remove: (cv) => removeLink(cv, linkId),
          restore: (link, index) => (cv) => insertLink(cv, link, index),
        }),
      moveLink: (linkId, toIndex) => void edit((cv) => moveLink(cv, linkId, toIndex)),
    }),
    [edit],
  )
}

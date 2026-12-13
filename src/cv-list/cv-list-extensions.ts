import type { ComponentType } from 'react'
import type { CV } from '~/cv'

/**
 * The extension points of the CV list. A feature writes a component with
 * these props; the composition place of the app gives the lists to
 * `CVListScreen` (the route). The screen and the card do not know the
 * features.
 */

/** What a card extension gets: the saved CV of the card. */
export type CVCardExtensionProps = { cv: CV }

export type CVListExtensions = {
  /** Icon buttons in the action row of each card, before Delete. */
  cardActions: readonly ComponentType<CVCardExtensionProps>[]
  /** Short notices at the bottom of each card. */
  cardNotices: readonly ComponentType<CVCardExtensionProps>[]
  /** Actions for the whole list, in the header next to "New CV". They show also when the list is empty. */
  pageActions: readonly ComponentType[]
}

/** No extensions. */
export const noCVListExtensions: CVListExtensions = { cardActions: [], cardNotices: [], pageActions: [] }

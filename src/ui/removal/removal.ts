/**
 * What a delete removed, in one shape for every kind of item (entry, bullet,
 * link, section, and later a CV in the CV list). `restore` puts the item back
 * at `index` with all its content, for example for an "Undo" action.
 */
export type Removal = {
  /** The kind of item for messages, for example "Entry". */
  noun: string
  /** The position of the item before the delete, from 0. */
  index: number
  /**
   * Puts the item back. Returns false when it cannot go back (for example
   * its section was deleted later, or the editor of that CV is closed): then
   * nothing changed, and a host does not say "restored".
   */
  restore: () => boolean | Promise<boolean>
}

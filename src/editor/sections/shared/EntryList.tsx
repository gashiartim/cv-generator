import { Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEntryListActions } from '~/editor/actions/entry-actions'
import { DeleteButton, DragHandle, MoveButtons, reorderItemClass } from '~/editor/reorder/ItemControls'
import { useReorderableList, type FocusTarget } from '~/editor/reorder/use-reorderable-list'
import { entryAnchor } from '~/editor/shell/anchors'
import { CollapsiblePanel } from '~/editor/ui/CollapsiblePanel'
import { descriptionClass, secondaryButtonClass } from '~/ui/styles'

type EntryListProps<Entry extends { id: string }> = {
  sectionId: string
  entries: Entry[]
  /** The text of the add button, for example "Add experience". */
  addLabel: string
  /**
   * What one entry is called in the button names and messages, in lower case,
   * for example "skill group": "Delete skill group 1 (Frontend)", "Skill group
   * deleted". Use the noun of `addLabel`. The default is "entry".
   */
  noun?: string
  /** The text when the list is empty. */
  emptyText: string
  /** The title of one entry in its header, for example "Engineer, Acme". */
  entryTitle: (entry: Entry, index: number) => string
  /** Short text under the title, for example the dates. */
  entrySubtitle?: (entry: Entry) => string
  /** The fields of one entry. */
  renderEntry: (entry: Entry) => ReactNode
}

const FOCUSABLE = 'input, select, textarea, [contenteditable="true"]'

/**
 * The entries of one section: add, delete, reorder (drag and move buttons),
 * each entry in a collapsible panel. A new entry opens and gets the focus.
 * Section editors give only the fields of one entry.
 */
export function EntryList<Entry extends { id: string }>({
  sectionId,
  entries,
  addLabel,
  noun = 'entry',
  emptyText,
  entryTitle,
  entrySubtitle,
  renderEntry,
}: EntryListProps<Entry>) {
  const messageNoun = noun.charAt(0).toUpperCase() + noun.slice(1)
  const actions = useEntryListActions(sectionId, messageNoun)
  const list = useReorderableList({
    items: entries,
    noun: messageNoun,
    onAdd: () => actions.add(),
    onRemove: actions.remove,
    onMove: actions.move,
  })

  return (
    <div className="flex flex-col gap-3">
      {entries.length === 0 ? (
        <p className={descriptionClass}>{emptyText}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {entries.map((entry, index) => {
            const title = entryTitle(entry, index)
            const itemLabel = `${noun} ${index + 1} (${title})`
            return (
              <li
                key={entry.id}
                id={entryAnchor(entry.id)}
                {...list.itemProps(entry.id, index)}
                className={`rounded-xl border border-slate-200 bg-slate-50/60 p-2 dark:border-slate-700 dark:bg-slate-900/40 ${reorderItemClass}`}
              >
                <EntryCard
                  focusRef={list.focusRef(entry.id)}
                  title={title}
                  subtitle={entrySubtitle?.(entry)}
                  defaultOpen={entry.id === list.addedId || entries.length === 1}
                  actions={
                    <>
                      <DragHandle {...list.handleProps(entry.id)} />
                      <MoveButtons itemLabel={itemLabel} {...list.moveProps(entry.id, index)} />
                      <DeleteButton itemLabel={itemLabel} onDelete={() => list.remove(entry.id)} />
                    </>
                  }
                >
                  {renderEntry(entry)}
                </EntryCard>
              </li>
            )
          })}
        </ol>
      )}
      <div>
        <button ref={list.addButtonRef} type="button" className={secondaryButtonClass} onClick={() => list.add()}>
          <Plus aria-hidden className="size-4" />
          {addLabel}
        </button>
      </div>
    </div>
  )
}

type EntryCardProps = {
  title: string
  subtitle?: string
  defaultOpen: boolean
  /** Registers the focus target of the entry: its first field. */
  focusRef: (target: FocusTarget | null) => void
  actions: ReactNode
  children: ReactNode
}

function EntryCard({ title, subtitle, defaultOpen, focusRef, actions, children }: EntryCardProps) {
  return (
    <CollapsiblePanel title={title} subtitle={subtitle} headingLevel={3} defaultOpen={defaultOpen} actions={actions}>
      <div
        ref={(content) => focusRef(content && { focus: () => content.querySelector<HTMLElement>(FOCUSABLE)?.focus() })}
        className="flex flex-col gap-4 px-2 pb-2"
      >
        {children}
      </div>
    </CollapsiblePanel>
  )
}

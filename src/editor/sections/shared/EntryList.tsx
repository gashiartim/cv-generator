import { Plus } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useEntryListActions } from '~/editor/actions/entry-actions'
import { DeleteButton, DragHandle, MoveButtons } from '~/editor/reorder/ItemControls'
import { useDragReorder } from '~/editor/reorder/use-drag-reorder'
import { useAnnounce } from '~/editor/ui/announcer'
import { CollapsiblePanel } from '~/editor/ui/CollapsiblePanel'
import { descriptionClass, secondaryButtonClass } from '~/editor/ui/styles'

type EntryListProps<Entry extends { id: string }> = {
  sectionId: string
  entries: Entry[]
  /** The text of the add button, for example "Add experience". */
  addLabel: string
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
  emptyText,
  entryTitle,
  entrySubtitle,
  renderEntry,
}: EntryListProps<Entry>) {
  const actions = useEntryListActions(sectionId)
  const announce = useAnnounce()
  const addButton = useRef<HTMLButtonElement>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const [focusAdd, setFocusAdd] = useState(false)
  const drag = useDragReorder((id, toIndex) => {
    actions.move(id, toIndex)
    announce(`Entry moved to position ${toIndex + 1} of ${entries.length}`)
  })

  useEffect(() => {
    if (!focusAdd) return
    addButton.current?.focus()
    setFocusAdd(false)
  }, [focusAdd])

  function add() {
    const id = actions.add()
    if (id) setFocusId(id)
  }

  function remove(entryId: string) {
    actions.remove(entryId)
    announce('Entry deleted')
    setFocusAdd(true)
  }

  return (
    <div className="flex flex-col gap-3">
      {entries.length === 0 ? (
        <p className={descriptionClass}>{emptyText}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {entries.map((entry, index) => {
            const title = entryTitle(entry, index)
            const itemLabel = `entry ${index + 1}`
            return (
              <li
                key={entry.id}
                data-reorder-item
                {...drag.itemProps(index)}
                className={[
                  'rounded-xl border border-slate-200 bg-slate-50/60 p-2 dark:border-slate-700 dark:bg-slate-900/40',
                  drag.draggedId === entry.id ? 'opacity-50' : '',
                  drag.targetIndex === index && drag.draggedId !== entry.id ? 'ring-2 ring-blue-600/60' : '',
                ].join(' ')}
              >
                <EntryCard
                  focusOnMount={entry.id === focusId}
                  onFocused={() => setFocusId(null)}
                  title={title}
                  subtitle={entrySubtitle?.(entry)}
                  defaultOpen={entry.id === focusId || entries.length === 1}
                  actions={
                    <>
                      <DragHandle {...drag.handleProps(entry.id)} />
                      <MoveButtons
                        itemLabel={`${itemLabel} (${title})`}
                        index={index}
                        count={entries.length}
                        onMove={(toIndex) => {
                          actions.move(entry.id, toIndex)
                          announce(`Entry moved to position ${toIndex + 1} of ${entries.length}`)
                        }}
                      />
                      <DeleteButton itemLabel={`${itemLabel} (${title})`} onDelete={() => remove(entry.id)} />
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
        <button ref={addButton} type="button" className={secondaryButtonClass} onClick={add}>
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
  focusOnMount: boolean
  onFocused: () => void
  actions: ReactNode
  children: ReactNode
}

function EntryCard({ title, subtitle, defaultOpen, focusOnMount, onFocused, actions, children }: EntryCardProps) {
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!focusOnMount) return
    contentRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
    onFocused()
  }, [focusOnMount, onFocused])

  return (
    <CollapsiblePanel title={title} subtitle={subtitle} headingLevel={3} defaultOpen={defaultOpen} actions={actions}>
      <div ref={contentRef} className="flex flex-col gap-4 px-2 pb-2">
        {children}
      </div>
    </CollapsiblePanel>
  )
}

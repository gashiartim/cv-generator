import { Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Link } from '~/cv'
import type { ContactActions } from '~/editor/actions/contact-actions'
import { TextField } from '~/editor/fields/TextField'
import { DeleteButton, DragHandle, MoveButtons } from '~/editor/reorder/ItemControls'
import { useDragReorder } from '~/editor/reorder/use-drag-reorder'
import { useAnnounce } from '~/editor/ui/announcer'
import { descriptionClass, labelClass, secondaryButtonClass } from '~/editor/ui/styles'
import { linkText } from '~/render/format/links'

type LinksEditorProps = {
  links: Link[]
  actions: Pick<ContactActions, 'addLink' | 'updateLink' | 'removeLink' | 'moveLink'>
}

/** The links of the contact details: a URL and an optional label each. */
export function LinksEditor({ links, actions }: LinksEditorProps) {
  const announce = useAnnounce()
  const urlFields = useRef(new Map<string, HTMLInputElement>())
  const addButton = useRef<HTMLButtonElement>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const drag = useDragReorder((id, toIndex) => {
    actions.moveLink(id, toIndex)
    announce(`Link moved to position ${toIndex + 1} of ${links.length}`)
  })

  useEffect(() => {
    if (focusId === null) return
    if (focusId === 'add-button') addButton.current?.focus()
    else urlFields.current.get(focusId)?.focus()
    setFocusId(null)
  }, [focusId, links])

  function add() {
    const id = actions.addLink()
    if (id) setFocusId(id)
  }

  function remove(linkId: string) {
    actions.removeLink(linkId)
    announce('Link deleted')
    setFocusId('add-button')
  }

  return (
    <div className="flex flex-col gap-2">
      <p className={labelClass}>Links</p>
      {links.length === 0 ? (
        <p className={descriptionClass}>No links yet. Add LinkedIn, GitHub, a portfolio or any other site.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {links.map((link, index) => {
            const itemLabel = `link ${index + 1}`
            const shownAs = linkText(link)
            return (
              <li
                key={link.id}
                data-reorder-item
                {...drag.itemProps(index)}
                className={[
                  'flex flex-col gap-2 rounded-xl border border-slate-200 p-2 dark:border-slate-700',
                  drag.draggedId === link.id ? 'opacity-50' : '',
                  drag.targetIndex === index && drag.draggedId !== link.id ? 'ring-2 ring-blue-600/60' : '',
                ].join(' ')}
              >
                <div className="flex items-center gap-1">
                  <DragHandle {...drag.handleProps(link.id)} />
                  <span className="flex-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                    Link {index + 1}
                  </span>
                  <MoveButtons
                    itemLabel={itemLabel}
                    index={index}
                    count={links.length}
                    onMove={(toIndex) => {
                      actions.moveLink(link.id, toIndex)
                      announce(`Link moved to position ${toIndex + 1} of ${links.length}`)
                    }}
                  />
                  <DeleteButton itemLabel={itemLabel} onDelete={() => remove(link.id)} />
                </div>
                <div className="grid min-w-0 gap-3 px-2 pb-1 sm:grid-cols-2">
                  <TextField
                    ref={(input) => {
                      if (input) urlFields.current.set(link.id, input)
                      else urlFields.current.delete(link.id)
                    }}
                    label={`Link ${index + 1} address`}
                    type="url"
                    inputMode="url"
                    autoComplete="url"
                    placeholder="linkedin.com/in/your-name"
                    value={link.url}
                    onChange={(url) => actions.updateLink(link.id, { url })}
                    description={shownAs ? `Shown in the PDF as: ${shownAs}` : 'The PDF shows it without “https://” and “www.”'}
                  />
                  <TextField
                    label={`Link ${index + 1} label (optional)`}
                    value={link.label}
                    onChange={(label) => actions.updateLink(link.id, { label })}
                    placeholder="For example: Portfolio"
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <div>
        <button ref={addButton} type="button" className={secondaryButtonClass} onClick={add}>
          <Plus aria-hidden className="size-4" />
          Add link
        </button>
      </div>
    </div>
  )
}

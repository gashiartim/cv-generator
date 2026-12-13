import { Plus } from 'lucide-react'
import { useId } from 'react'
import type { Link } from '~/cv'
import type { ContactActions } from '~/editor/actions/contact-actions'
import { TextField } from '~/editor/fields/TextField'
import { DeleteButton, DragHandle, MoveButtons, reorderItemClass } from '~/editor/reorder/ItemControls'
import { useReorderableList } from '~/editor/reorder/use-reorderable-list'
import { linkText } from '~/render'
import { descriptionClass, labelClass, secondaryButtonClass } from '~/ui/styles'

type LinksEditorProps = {
  links: Link[]
  actions: Pick<ContactActions, 'addLink' | 'updateLink' | 'removeLink' | 'moveLink'>
}

/** The links of the contact details: a URL and an optional label each. */
export function LinksEditor({ links, actions }: LinksEditorProps) {
  const labelId = useId()
  const list = useReorderableList({
    items: links,
    noun: 'Link',
    onAdd: () => actions.addLink(),
    onRemove: actions.removeLink,
    onMove: actions.moveLink,
    isEmpty: (link) => link.url.trim() === '' && link.label.trim() === '',
  })

  return (
    <div className="flex flex-col gap-2">
      <p id={labelId} className={labelClass}>
        Links
      </p>
      {links.length === 0 ? (
        <p className={descriptionClass}>No links yet. Add LinkedIn, GitHub, a portfolio or any other site.</p>
      ) : (
        <ul aria-labelledby={labelId} className="flex flex-col gap-3">
          {links.map((link, index) => {
            const itemLabel = `link ${index + 1}`
            const shownAs = linkText(link)
            const focusRef = list.focusRef(link.id)
            return (
              <li
                key={link.id}
                {...list.itemProps(link.id, index)}
                className={`flex flex-col gap-2 rounded-xl border border-slate-200 p-2 dark:border-slate-700 ${reorderItemClass}`}
              >
                <div className="flex items-center gap-1">
                  <DragHandle {...list.handleProps(link.id)} />
                  <span className="flex-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                    Link {index + 1}
                  </span>
                  <MoveButtons itemLabel={itemLabel} {...list.moveProps(link.id, index)} />
                  <DeleteButton itemLabel={itemLabel} onDelete={() => list.remove(link.id)} />
                </div>
                <div className="grid min-w-0 gap-3 px-2 pb-1 sm:grid-cols-2">
                  <TextField
                    ref={(input) => focusRef(input && { focus: () => input.focus() })}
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
        <button ref={list.addButtonRef} type="button" className={secondaryButtonClass} onClick={() => list.add()}>
          <Plus aria-hidden className="size-4" />
          Add link
        </button>
      </div>
    </div>
  )
}

import { Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Bullet, RichText } from '~/cv'
import { RichTextField, type RichTextFieldHandle } from '~/editor/fields/rich-text/RichTextField'
import { DeleteButton, DragHandle, MoveButtons } from '~/editor/reorder/ItemControls'
import { useDragReorder } from '~/editor/reorder/use-drag-reorder'
import { useAnnounce } from '~/editor/ui/announcer'
import { descriptionClass, labelClass, secondaryButtonClass } from '~/editor/ui/styles'

type BulletListEditorProps = {
  bullets: Bullet[]
  /** Adds an empty bullet at this index and returns its id. */
  onAdd: (atIndex: number) => string | undefined
  onChange: (bulletId: string, text: RichText) => void
  onRemove: (bulletId: string) => void
  onMove: (bulletId: string, toIndex: number) => void
}

type FocusRequest = { id: string; at: 'start' | 'end' } | { id: 'add-button' }

/**
 * The bullets of one entry. Keyboard: Enter adds the next bullet, Backspace in
 * an empty bullet deletes it. Reorder by drag or with move up / move down.
 */
export function BulletListEditor({ bullets, onAdd, onChange, onRemove, onMove }: BulletListEditorProps) {
  const announce = useAnnounce()
  const fields = useRef(new Map<string, RichTextFieldHandle>())
  const addButton = useRef<HTMLButtonElement>(null)
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null)
  const drag = useDragReorder((id, toIndex) => {
    onMove(id, toIndex)
    announce(`Bullet moved to position ${toIndex + 1} of ${bullets.length}`)
  })

  useEffect(() => {
    if (!focusRequest) return
    if (focusRequest.id === 'add-button') addButton.current?.focus()
    else if ('at' in focusRequest) fields.current.get(focusRequest.id)?.focus(focusRequest.at)
    setFocusRequest(null)
  }, [focusRequest, bullets])

  function add(atIndex: number) {
    const id = onAdd(atIndex)
    if (id) setFocusRequest({ id, at: 'start' })
  }

  function remove(index: number, focusPrevious: boolean) {
    const bullet = bullets[index]
    if (!bullet) return
    const previous = bullets[index - 1]
    const next = bullets[index + 1]
    onRemove(bullet.id)
    announce('Bullet deleted')
    if (focusPrevious && previous) setFocusRequest({ id: previous.id, at: 'end' })
    else if (next) setFocusRequest({ id: next.id, at: 'start' })
    else if (previous) setFocusRequest({ id: previous.id, at: 'end' })
    else setFocusRequest({ id: 'add-button' })
  }

  return (
    <div className="flex flex-col gap-2">
      <p className={labelClass}>Bullets</p>
      {bullets.length === 0 ? (
        <p className={descriptionClass}>No bullets yet. Short statements of what you did and achieved work best.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {bullets.map((bullet, index) => {
            const itemLabel = `bullet ${index + 1}`
            return (
              <li
                key={bullet.id}
                data-reorder-item
                {...drag.itemProps(index)}
                className={[
                  'flex items-start gap-1 rounded-lg',
                  drag.draggedId === bullet.id ? 'opacity-50' : '',
                  drag.targetIndex === index && drag.draggedId !== bullet.id ? 'ring-2 ring-blue-600/60' : '',
                ].join(' ')}
              >
                <DragHandle {...drag.handleProps(bullet.id)} />
                <div className="min-w-0 flex-1">
                  <RichTextField
                    ref={(handle) => {
                      if (handle) fields.current.set(bullet.id, handle)
                      else fields.current.delete(bullet.id)
                    }}
                    label={`Bullet ${index + 1} of ${bullets.length}`}
                    hideLabel
                    toolbar="floating"
                    value={bullet.text}
                    onChange={(text) => onChange(bullet.id, text)}
                    onEnter={() => add(index + 1)}
                    onBackspaceWhenEmpty={() => remove(index, true)}
                    placeholder="What did you do, and what was the result?"
                  />
                </div>
                <MoveButtons
                  itemLabel={itemLabel}
                  index={index}
                  count={bullets.length}
                  onMove={(toIndex) => {
                    onMove(bullet.id, toIndex)
                    announce(`Bullet moved to position ${toIndex + 1} of ${bullets.length}`)
                  }}
                />
                <DeleteButton itemLabel={itemLabel} onDelete={() => remove(index, false)} />
              </li>
            )
          })}
        </ul>
      )}
      <div>
        <button ref={addButton} type="button" className={secondaryButtonClass} onClick={() => add(bullets.length)}>
          <Plus aria-hidden className="size-4" />
          Add bullet
        </button>
      </div>
    </div>
  )
}

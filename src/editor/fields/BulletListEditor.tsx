import { Plus } from 'lucide-react'
import { useId } from 'react'
import { isRichTextEmpty, type Bullet, type RichText } from '~/cv'
import { RichTextField } from '~/editor/fields/rich-text/RichTextField'
import type { Removal } from '~/ui/removal/removal'
import { DeleteButton, DragHandle, MoveButtons, reorderItemClass } from '~/editor/reorder/ItemControls'
import { bulletAnchor } from '~/editor/shell/anchors'
import { useReorderableList } from '~/editor/reorder/use-reorderable-list'
import { descriptionClass, labelClass, secondaryButtonClass } from '~/ui/styles'

type BulletListEditorProps = {
  bullets: Bullet[]
  /** Adds an empty bullet at this index and returns its id. */
  onAdd: (atIndex: number) => string | undefined
  onChange: (bulletId: string, text: RichText) => void
  /** Deletes the bullet and returns what was removed. */
  onRemove: (bulletId: string) => Removal | null
  onMove: (bulletId: string, toIndex: number) => void
}

/**
 * The bullets of one entry. Keyboard: Enter adds the next bullet, Backspace in
 * an empty bullet deletes it. Reorder by drag or with move up / move down.
 */
export function BulletListEditor({ bullets, onAdd, onChange, onRemove, onMove }: BulletListEditorProps) {
  const labelId = useId()
  const list = useReorderableList({
    items: bullets,
    noun: 'Bullet',
    onAdd,
    onRemove,
    onMove,
    focusAfterRemove: 'neighbour',
    isEmpty: (bullet) => isRichTextEmpty(bullet.text),
  })

  return (
    <div className="flex flex-col gap-2">
      <p id={labelId} className={labelClass}>
        Bullets
      </p>
      {bullets.length === 0 ? (
        <p className={descriptionClass}>No bullets yet. Short statements of what you did and achieved work best.</p>
      ) : (
        <ul aria-labelledby={labelId} className="flex flex-col gap-2">
          {bullets.map((bullet, index) => {
            const itemLabel = `bullet ${index + 1}`
            return (
              <li
                key={bullet.id}
                id={bulletAnchor(bullet.id)}
                {...list.itemProps(bullet.id, index)}
                className={`flex items-start gap-1 rounded-lg ${reorderItemClass}`}
              >
                <DragHandle {...list.handleProps(bullet.id)} />
                <div className="min-w-0 flex-1">
                  <RichTextField
                    ref={list.focusRef(bullet.id)}
                    label={`Bullet ${index + 1} of ${bullets.length}`}
                    hideLabel
                    toolbar="floating"
                    value={bullet.text}
                    onChange={(text) => onChange(bullet.id, text)}
                    onEnter={() => list.add(index + 1)}
                    onBackspaceWhenEmpty={() => list.remove(bullet.id, { focus: 'previous' })}
                    placeholder="What did you do, and what was the result?"
                  />
                </div>
                <MoveButtons itemLabel={itemLabel} {...list.moveProps(bullet.id, index)} />
                <DeleteButton itemLabel={itemLabel} onDelete={() => list.remove(bullet.id)} />
              </li>
            )
          })}
        </ul>
      )}
      <div>
        <button ref={list.addButtonRef} type="button" className={secondaryButtonClass} onClick={() => list.add()}>
          <Plus aria-hidden className="size-4" />
          Add bullet
        </button>
      </div>
    </div>
  )
}

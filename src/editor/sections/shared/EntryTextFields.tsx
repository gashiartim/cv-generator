import { useBulletActions } from '~/editor/actions/entry-actions'
import { BulletListEditor } from '~/editor/fields/BulletListEditor'
import { RichTextField } from '~/editor/fields/rich-text/RichTextField'
import type { Bullet, RichText } from '~/cv'

type EntryTextFieldsProps = {
  sectionId: string
  entry: { id: string; paragraph: RichText; bullets: Bullet[] }
  onParagraphChange: (paragraph: RichText) => void
  /** The hint in the empty description, for example "A short paragraph about the project." */
  placeholder: string
}

/**
 * The optional paragraph and the bullets of an entry. The entry types that
 * have both (Experience, Education, Projects) share this one form part. The caller saves
 * the paragraph, so the part does not depend on one entry type.
 */
export function EntryTextFields({ sectionId, entry, onParagraphChange, placeholder }: EntryTextFieldsProps) {
  const bullets = useBulletActions(sectionId, entry.id)
  return (
    <>
      <RichTextField
        label="Description (optional)"
        multiline
        value={entry.paragraph}
        onChange={onParagraphChange}
        placeholder={placeholder}
      />
      <BulletListEditor
        bullets={entry.bullets}
        onAdd={bullets.add}
        onChange={bullets.update}
        onRemove={bullets.remove}
        onMove={bullets.move}
      />
    </>
  )
}

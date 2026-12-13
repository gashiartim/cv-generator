import { isRichTextEmpty, type Bullet, type RichText } from '~/cv'
import { filledBullets } from '~/render/sections/content-checks'
import type { SectionParts } from '~/render/template'

type EntryTextProps = {
  entry: { paragraph: RichText; bullets: readonly Bullet[] }
  parts: Pick<SectionParts, 'Paragraph' | 'BulletList'>
}

/** The optional paragraph and the bullets of an entry. */
export function EntryText({ entry, parts: { Paragraph, BulletList } }: EntryTextProps) {
  const bullets = filledBullets(entry.bullets)
  return (
    <>
      {isRichTextEmpty(entry.paragraph) ? null : <Paragraph text={entry.paragraph} />}
      {bullets.length > 0 ? <BulletList bullets={bullets} /> : null}
    </>
  )
}

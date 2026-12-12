import type { Section } from '~/cv'
import { descriptionClass } from '~/editor/ui/styles'

/**
 * The defined fallback for a section type that has no editor yet. The
 * editor does not change the section, so its content is kept on save and the
 * Preview shows it.
 */
export function SectionWithoutEditor({ section }: { section: Section }) {
  return (
    <p className={descriptionClass}>
      You cannot edit the {section.title} section here yet. Its content stays in your CV and shows in the Preview.
    </p>
  )
}

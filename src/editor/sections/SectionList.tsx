import { SectionPanel } from '~/editor/sections/SectionPanel'
import { useCVSelector } from '~/editor/state/editor-store-context'

/** All sections of the CV, in the CV order, each with the form of its type. */
export function SectionList() {
  const sections = useCVSelector((cv) => cv.sections)
  return (
    <div className="flex flex-col gap-4">
      {sections.map((section, index) => (
        <SectionPanel key={section.id} section={section} index={index} count={sections.length} />
      ))}
    </div>
  )
}

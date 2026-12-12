import { Eye, EyeOff } from 'lucide-react'
import { useSectionActions } from '~/editor/actions/section-actions'
import type { SectionPanelActionProps } from '~/editor/sections/section-panel-actions'
import { useAnnounce } from '~/ui/announcer'
import { iconButtonClass } from '~/ui/styles'

const hiddenLook =
  'bg-amber-100 text-amber-900 hover:bg-amber-200 hover:text-amber-950 dark:bg-amber-950 dark:text-amber-200 dark:hover:bg-amber-900 dark:hover:text-amber-100'

/**
 * Shows or hides the section in the PDF (a toggle button). A hidden section
 * keeps its content and stays in the form, marked "Hidden in the PDF".
 */
export function VisibilityControl({ section }: SectionPanelActionProps) {
  const { setVisible } = useSectionActions(section.id)
  const announce = useAnnounce()

  function toggle() {
    setVisible(!section.visible)
    announce(section.visible ? `${section.title} hidden in the PDF` : `${section.title} shown in the PDF`)
  }

  return (
    <button
      type="button"
      className={`${iconButtonClass} ${section.visible ? '' : hiddenLook}`}
      aria-pressed={section.visible}
      aria-label={`Show ${section.title} in the PDF`}
      // The tooltip says the state, as the pressed state of the name does (WCAG 2.5.3).
      title={section.visible ? 'Shown in the PDF' : 'Hidden in the PDF'}
      onClick={toggle}
    >
      {section.visible ? <Eye aria-hidden className="size-4" /> : <EyeOff aria-hidden className="size-4" />}
    </button>
  )
}

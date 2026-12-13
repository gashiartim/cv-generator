import { sectionAnchor } from '~/editor/shell/anchors'

const FIELDS = 'input, select, textarea, [contenteditable="true"]'
const CONTROLS = 'button:not([disabled]), a[href]'

/**
 * Moves the focus into the section with this id: its first field, else the
 * first control of its form (for example "Add entry"), else its title button.
 * Returns false when the section is not in the page.
 */
export function focusSection(sectionId: string): boolean {
  const panel = document.getElementById(sectionAnchor(sectionId))
  if (!panel) return false
  const title = panel.querySelector<HTMLElement>('button[aria-expanded]')
  const contentId = title?.getAttribute('aria-controls')
  const content = contentId ? document.getElementById(contentId) : null
  const target =
    content?.querySelector<HTMLElement>(FIELDS) ?? content?.querySelector<HTMLElement>(CONTROLS) ?? title ?? panel
  target.focus()
  return true
}

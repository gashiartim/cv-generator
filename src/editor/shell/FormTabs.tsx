import { useRef, useState, type KeyboardEvent } from 'react'
import type { FormTab } from '~/editor/shell/form-panels'
import { rovingIndex } from '~/ui/roving-focus'
import { focusRing, forcedColorsSelectedTextClass } from '~/ui/styles'

export const formTabId = (id: string) => `form-tab-${id}`
export const formPanelId = (id: string) => `form-panel-${id}`

/**
 * The tabs of the form (the ARIA tabs pattern: one Tab stop, arrow keys,
 * Home and End). All panels stay in the page (hidden), so a link from a hint
 * can find its place: `revealAndFocus` selects the tab around it.
 */
export function FormTabs({ tabs }: { tabs: readonly FormTab[] }) {
  const [selected, setSelected] = useState(tabs[0]?.id)
  const refs = useRef(new Map<string, HTMLButtonElement>())

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const next = rovingIndex(event.key, tabs.findIndex((tab) => tab.id === selected), tabs.length)
    const target = next === null ? undefined : tabs[next]
    if (!target) return
    event.preventDefault()
    setSelected(target.id)
    refs.current.get(target.id)?.focus()
  }

  return (
    <>
      <div
        role="tablist"
        aria-label="Form"
        onKeyDown={onKeyDown}
        className="sticky top-0 z-20 -mx-1 flex gap-1 overflow-x-auto border-b border-rule bg-canvas px-1"
      >
        {tabs.map(({ id, label, Count }) => {
          const isSelected = id === selected
          return (
            <button
              key={id}
              ref={(button) => {
                if (button) refs.current.set(id, button)
              }}
              type="button"
              role="tab"
              id={formTabId(id)}
              aria-selected={isSelected}
              aria-controls={formPanelId(id)}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelected(id)}
              className={[
                '-mb-px inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-bold whitespace-nowrap',
                isSelected
                  ? `border-accent text-ink ${forcedColorsSelectedTextClass}`
                  : 'border-transparent text-ink-soft hover:border-field hover:text-ink',
                focusRing,
              ].join(' ')}
            >
              {label}
              {Count ? <Count /> : null}
            </button>
          )
        })}
      </div>
      {tabs.map(({ id, panels }) => (
        <div
          key={id}
          role="tabpanel"
          id={formPanelId(id)}
          aria-labelledby={formTabId(id)}
          hidden={id !== selected}
          className="flex flex-col gap-6 pt-5"
        >
          {panels.map((Panel, index) => (
            <Panel key={index} />
          ))}
        </div>
      ))}
    </>
  )
}

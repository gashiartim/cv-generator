import { useCallback, useEffect, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react'
import type { Timers } from '~/session-ports'
import { useAnnounce } from '~/ui/announcer'
import type { Removal } from '~/ui/removal/removal'
import { RemovalReporterProvider } from '~/ui/removal/removal-reporter'
import { UndoMessage } from '~/ui/removal/UndoMessage'
import { createUndoController } from '~/ui/removal/undo-controller'
import { isUndoShortcut } from '~/ui/removal/undo-shortcut'

export type UndoRemovalsProps = {
  timers: Timers
  /**
   * Calls the listener when the user goes to another place (route or CV),
   * where the last delete no longer applies. Returns the function that stops it.
   */
  subscribeToLeave?: (listener: () => void) => () => void
  children: ReactNode
}

/**
 * The delete handling with undo: each reported delete shows the "Undo"
 * message (`UndoMessage`) and is announced one time. Undo (the button, or
 * Ctrl+Z / Command+Z when the focus is in this subtree but not in a text
 * field) calls `removal.restore()` and announces the result. The rules of
 * time and of several deletes are in `undo-controller.ts`.
 */
export function UndoRemovals({ timers, subscribeToLeave, children }: UndoRemovalsProps) {
  const announce = useAnnounce()
  const [controller] = useState(() => createUndoController({ timers }))
  const notice = useSyncExternalStore(controller.subscribe, controller.notice, () => null)

  useEffect(() => controller.stop, [controller])
  useEffect(() => subscribeToLeave?.(controller.dismiss), [subscribeToLeave, controller])

  const report = useCallback(
    (removal: Removal) => {
      controller.show(removal)
      announce(`${removal.noun} deleted. Undo is available.`)
    },
    [controller, announce],
  )

  const undo = useCallback(async () => {
    const shown = controller.notice()
    const outcome = await controller.undo()
    if (!shown || outcome === 'none') return
    announce(outcome === 'restored' ? `${shown.noun} restored` : `${shown.noun} could not be restored`)
  }, [controller, announce])

  function onKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || !controller.canUndo() || !isUndoShortcut(event)) return
    event.preventDefault()
    void undo()
  }

  return (
    <RemovalReporterProvider report={report}>
      {/* `contents`: no box, so the layout of the children does not change. */}
      <div className="contents" onKeyDown={onKeyDown}>
        {children}
        {notice && (
          <UndoMessage
            notice={notice}
            onUndo={() => void undo()}
            onDismiss={controller.dismiss}
            onHold={controller.hold}
            onRelease={controller.release}
          />
        )}
      </div>
    </RemovalReporterProvider>
  )
}

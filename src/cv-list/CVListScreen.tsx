import { Plus } from 'lucide-react'
import { useMemo, useRef } from 'react'
import { useDocumentServices, useLocaleServices } from '~/app/app-services'
import type { CV } from '~/cv'
import { CVCard, cvFocusSelector } from '~/cv-list/CVCard'
import { noCVListExtensions, type CVListExtensions } from '~/cv-list/cv-list-extensions'
import { EmptyCVList, emptyListActionSelector } from '~/cv-list/EmptyCVList'
import { formatChangeDate } from '~/cv-list/format-change-date'
import type { CVLinkComponent, ScreenLinkComponent } from '~/cv-list/links'
import { useCVList } from '~/cv-list/use-cv-list'
import { useCVListActions } from '~/cv-list/use-cv-list-actions'
import { useFocusAfterUpdate } from '~/cv-list/use-focus-after-update'
import { createTaskQueue, CVThumbnail } from '~/preview'
import { StatusMessage } from '~/ui/StatusMessage'
import { primaryButtonClass } from '~/ui/styles'

type CVListScreenProps = {
  CVLink: CVLinkComponent
  /** A link to the start screen. */
  NewCVLink: ScreenLinkComponent
  /** The controls of features (for example Backup files). */
  extensions?: CVListExtensions
}

const countText = (count: number) => (count === 1 ? '1 CV' : `${count} CVs`)

/** The CV list: all saved CVs, the most recently changed first, with create, open, rename, duplicate and delete. */
export function CVListScreen({ CVLink, NewCVLink, extensions = noCVListExtensions }: CVListScreenProps) {
  const { state, reload } = useCVList()
  const actions = useCVListActions(reload)
  const { renderer, reader } = useDocumentServices()
  const { locale } = useLocaleServices()
  // One queue for the screen: the thumbnails render one at a time.
  const queue = useMemo(() => createTaskQueue(), [])
  const mainRef = useRef<HTMLElement>(null)
  const focusAfterUpdate = useFocusAfterUpdate(mainRef, state)

  if (state.status === 'loading') return <StatusMessage tone="loading" title="Opening your CVs…" />
  if (state.status === 'failed') {
    return (
      <StatusMessage tone="error" title="Your CVs could not be read">
        <button type="button" className={`${primaryButtonClass} mt-2`} onClick={reload}>
          Try again
        </button>
      </StatusMessage>
    )
  }

  const { cvs } = state

  async function duplicate(cv: CV) {
    const copy = await actions.duplicate(cv)
    if (copy) focusAfterUpdate([cvFocusSelector(copy.id)])
  }

  async function remove(cv: CV, index: number) {
    // The focus goes to the next CV, else to the one before, else to the action of the empty list.
    const next = cvs[index + 1] ?? cvs[index - 1]
    focusAfterUpdate([...(next ? [cvFocusSelector(next.id)] : []), emptyListActionSelector])
    // After an undo, the focus goes to the CV that came back (the empty-list action is gone then).
    await actions.remove(cv, index, () => focusAfterUpdate([cvFocusSelector(cv.id)]))
  }

  return (
    <main ref={mainRef} className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-8 pb-16">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Your CVs</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {cvs.length > 0 ? `${countText(cvs.length)} · saved in this browser` : 'Saved in this browser'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {extensions.pageActions.map((Action, index) => (
            <Action key={index} />
          ))}
          {cvs.length > 0 ? (
            <NewCVLink className={primaryButtonClass}>
              <Plus aria-hidden className="size-4" />
              New CV
            </NewCVLink>
          ) : null}
        </div>
      </header>

      {actions.problem ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
        >
          {actions.problem}
        </p>
      ) : null}

      {cvs.length === 0 ? (
        <EmptyCVList NewCVLink={NewCVLink} />
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cvs.map((cv, index) => (
            <li key={cv.id}>
              <CVCard
                cv={cv}
                thumbnail={<CVThumbnail cv={cv} renderer={renderer} reader={reader} queue={queue} />}
                changed={formatChangeDate(cv.updatedAt, locale)}
                CVLink={CVLink}
                onRename={(name) => actions.rename(cv, name)}
                onDuplicate={() => void duplicate(cv)}
                onDelete={() => void remove(cv, index)}
                actions={extensions.cardActions.map((Action, position) => (
                  <Action key={position} cv={cv} />
                ))}
                notices={extensions.cardNotices.map((Notice, position) => (
                  <Notice key={position} cv={cv} />
                ))}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

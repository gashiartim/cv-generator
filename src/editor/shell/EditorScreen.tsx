import { useRef, useState } from 'react'
import type { LegacyNotice } from '~/editor/session/legacy-notice'
import { BackLink } from '~/editor/shell/back-link'
import { EditorTabs, panelId, tabId, type EditorView } from '~/editor/shell/EditorTabs'
import { formPanels } from '~/editor/shell/form-panels'
import { EditorDownloadButton } from '~/editor/shell/EditorDownloadButton'
import { FeatureHeaderActions } from '~/editor/shell/header-actions'
import { LegacyNoticeBanner } from '~/editor/shell/LegacyNoticeBanner'
import { PreviewPane } from '~/editor/shell/PreviewPane'
import { SaveStatusIndicator } from '~/editor/shell/SaveStatusIndicator'
import { useMediaQuery, WIDE_SCREEN } from '~/editor/shell/use-media-query'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { pageTitle, useDocumentTitle } from '~/ui/use-document-title'

type EditorScreenProps = {
  notice: LegacyNotice | null
}

/**
 * The editor: the form and the live Preview. On a large screen they are side
 * by side; on a small screen the user switches with the Edit and Preview tabs.
 */
export function EditorScreen({ notice }: EditorScreenProps) {
  const cvName = useCVSelector((cv) => cv.name)
  // Two editor tabs can be told apart by the CV name.
  useDocumentTitle(pageTitle(`${cvName} – Editor`))
  const heading = useRef<HTMLHeadingElement>(null)
  const wide = useMediaQuery(WIDE_SCREEN)
  const [view, setView] = useState<EditorView>('edit')
  const showForm = wide || view === 'edit'
  const showPreview = wide || view === 'preview'
  // On a small screen the two parts are tab panels; on a large screen both show.
  const panelProps = (part: EditorView) =>
    wide ? {} : { role: 'tabpanel', id: panelId(part), 'aria-labelledby': tabId(part), tabIndex: -1 }
  // On a large screen the Preview scrolls on its own: it must take the focus, so the keyboard can scroll it.
  const scrollRegionProps = wide ? { role: 'region', 'aria-label': 'Preview pages', tabIndex: 0 } : {}

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-4 px-4 pt-4 pb-16">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-col items-start">
          <BackLink />
          <h1 ref={heading} tabIndex={-1} className="text-lg font-bold [overflow-wrap:anywhere] text-slate-900 dark:text-white">{cvName}</h1>
          <SaveStatusIndicator />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FeatureHeaderActions />
          <EditorDownloadButton />
        </div>
      </header>

      {notice ? <LegacyNoticeBanner notice={notice} onClosed={() => heading.current?.focus()} /> : null}

      {wide ? null : <EditorTabs view={view} onChange={setView} />}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div {...panelProps('edit')} hidden={!showForm} className="flex min-w-0 flex-col gap-4">
          <h2 className="sr-only">Edit</h2>
          {formPanels.map((Panel, index) => (
            <Panel key={index} />
          ))}
        </div>
        <div
          {...panelProps('preview')}
          {...scrollRegionProps}
          hidden={!showPreview}
          className="min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1"
        >
          <h2 className="sr-only">Preview</h2>
          {showPreview ? <PreviewPane /> : null}
        </div>
      </div>
    </main>
  )
}

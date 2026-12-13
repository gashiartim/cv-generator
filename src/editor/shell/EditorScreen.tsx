import { useRef, useState } from 'react'
import type { LegacyNotice } from '~/editor/session/legacy-notice'
import { BackLink } from '~/editor/shell/back-link'
import { EditorTabs, panelId, tabId, type EditorView } from '~/editor/shell/EditorTabs'
import { formTabs } from '~/editor/shell/form-panels'
import { FormTabs } from '~/editor/shell/FormTabs'
import { EditorDownloadButton } from '~/editor/shell/EditorDownloadButton'
import { FeatureHeaderActions } from '~/editor/shell/header-actions'
import { LegacyNoticeBanner } from '~/editor/shell/LegacyNoticeBanner'
import { PreviewPane } from '~/editor/shell/PreviewPane'
import { SaveStatusIndicator } from '~/editor/shell/SaveStatusIndicator'
import { SiteLink } from '~/editor/shell/site-link'
import { useMediaQuery, WIDE_SCREEN } from '~/editor/shell/use-media-query'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { pageTitle, useDocumentTitle } from '~/ui/use-document-title'

type EditorScreenProps = {
  notice: LegacyNotice | null
}

/**
 * The editor: one compact bar (product name, the way back, the CV name with
 * the save status, the actions), then the form and the live Preview. On a
 * large screen they fill the window side by side and each scrolls on its own;
 * on a small screen the user switches with the Edit and Preview tabs.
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
  // On a large screen each part scrolls on its own: the Preview must take the focus, so the keyboard can scroll it.
  const scrollRegionProps = wide ? { role: 'region', 'aria-label': 'Preview pages', tabIndex: 0 } : {}

  return (
    <main className="flex min-h-dvh flex-col lg:h-dvh">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-rule bg-canvas px-3 py-2 sm:px-5">
        <nav aria-label="Site" className="flex items-center gap-2">
          <SiteLink />
          <BackLink />
        </nav>
        <div className="flex min-w-0 flex-1 basis-56 flex-col">
          <h1 ref={heading} tabIndex={-1} className="font-display text-lg leading-snug font-bold [overflow-wrap:anywhere] text-ink">
            {cvName}
          </h1>
          <SaveStatusIndicator />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FeatureHeaderActions />
          <EditorDownloadButton />
        </div>
      </header>

      {notice ? (
        <div className="px-3 pt-3 sm:px-5">
          <LegacyNoticeBanner notice={notice} onClosed={() => heading.current?.focus()} />
        </div>
      ) : null}

      {wide ? null : (
        <div className="px-3 pt-3 sm:px-5">
          <EditorTabs view={view} onChange={setView} />
        </div>
      )}

      <div className="lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,38rem)_minmax(0,1fr)]">
        <div
          {...panelProps('edit')}
          hidden={!showForm}
          className="min-w-0 px-3 pb-16 sm:px-5 lg:overflow-y-auto lg:border-r lg:border-rule"
        >
          <h2 className="sr-only">Edit</h2>
          <FormTabs tabs={formTabs} />
        </div>
        <div
          {...panelProps('preview')}
          {...scrollRegionProps}
          hidden={!showPreview}
          className="min-w-0 bg-tint px-3 py-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:px-8 lg:overflow-y-auto"
        >
          <h2 className="sr-only">Preview</h2>
          <div className="mx-auto max-w-3xl">{showPreview ? <PreviewPane /> : null}</div>
        </div>
      </div>
    </main>
  )
}

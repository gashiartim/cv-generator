import { Link, createFileRoute } from '@tanstack/react-router'
import { Suspense, useCallback } from 'react'
import { useHydrateCVStore, useCVStore, cvActions } from '~/store/cv.store'
import { CVHtmlTemplate } from '~/components/templates/CVHtmlTemplates'
import type { CVTemplate } from '~/store/cv.types'

export const Route = createFileRoute('/preview')({
  component: PreviewPage,
})

const templates: Array<{ id: CVTemplate; label: string }> = [
  { id: 'modern', label: 'Modern' },
  { id: 'classic', label: 'Classic' },
  { id: 'minimal', label: 'Minimal' },
]

function PreviewPage() {
  useHydrateCVStore()
  const state = useCVStore((s) => s)

  const handleDownload = useCallback(async () => {
    const { pdf } = await import('@react-pdf/renderer')
    const { CVPdfDocument: Doc } = await import(
      '~/components/templates/CVPdfDocument'
    )
    const blob = await pdf(<Doc state={state} />).toBlob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${state.personal.name || 'cv'}.pdf`
    link.click()
    URL.revokeObjectURL(url)
  }, [state])

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Preview Your CV</h1>
          <p className="text-sm text-slate-500">
            Switch templates and download when ready.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/builder/personal"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            Edit CV
          </Link>
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800"
          >
            Download PDF
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        {templates.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => cvActions.setSelectedTemplate(t.id)}
            className={[
              'rounded-lg px-4 py-2 text-sm transition-colors',
              state.selectedTemplate === t.id
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
            ].join(' ')}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Suspense fallback={<div className="py-12 text-center text-sm text-slate-400">Loading preview...</div>}>
        <CVHtmlTemplate
          state={state}
          template={state.selectedTemplate}
        />
      </Suspense>
    </div>
  )
}

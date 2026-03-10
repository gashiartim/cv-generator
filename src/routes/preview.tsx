import { Link, createFileRoute } from '@tanstack/react-router'
import { Suspense, useCallback } from 'react'
import { useHydrateCVStore, useCVStore, cvActions } from '~/store/cv.store'
import { CVHtmlTemplate } from '~/components/templates/CVHtmlTemplates'
import type { CVTemplate } from '~/store/cv.types'
import { generateSEO, seoPresets } from '~/utils/seo'

export const Route = createFileRoute('/preview')({
  head: () => ({
    meta: generateSEO({
      ...seoPresets.preview,
      url: '/preview',
    }),
  }),
  component: PreviewPage,
})

const templates: Array<{ id: CVTemplate; label: string; description: string }> = [
  { id: 'modern', label: 'Modern', description: 'Dark sidebar, clean two-column' },
  { id: 'classic', label: 'Classic', description: 'Serif, centered header' },
  { id: 'minimal', label: 'Minimal', description: 'Clean whitespace, light tags' },
  { id: 'executive', label: 'Executive', description: 'Navy sidebar, gold accents' },
  { id: 'technical', label: 'Technical', description: 'Skills by category, monospace' },
  { id: 'creative', label: 'Creative', description: 'Coral gradient, bold style' },
  { id: 'academic', label: 'Academic', description: 'Serif, publications section' },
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
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Preview Your CV</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Switch templates and download when ready.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/builder/personal"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Edit CV
          </Link>
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            Download PDF
          </button>
        </div>
      </div>

      {/* Template picker */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
        {templates.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => cvActions.setSelectedTemplate(t.id)}
            title={t.description}
            className={[
              'flex flex-col items-center gap-1 rounded-xl border px-3 py-2.5 text-center text-xs transition-all',
              state.selectedTemplate === t.id
                ? 'border-slate-900 bg-slate-900 text-white shadow-md dark:border-white dark:bg-white dark:text-slate-900'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-700',
            ].join(' ')}
          >
            <span className="font-semibold">{t.label}</span>
            <span className={`text-[10px] leading-tight ${state.selectedTemplate === t.id ? 'text-slate-300 dark:text-slate-600' : 'text-slate-400 dark:text-slate-500'}`}>
              {t.description}
            </span>
          </button>
        ))}
      </div>

      <Suspense fallback={<div className="py-12 text-center text-sm text-slate-400">Loading preview...</div>}>
        <div className="mx-auto w-full max-w-[860px]">
          <div className="aspect-[210/297] w-full overflow-hidden">
            <CVHtmlTemplate
              state={state}
              template={state.selectedTemplate}
            />
          </div>
        </div>
      </Suspense>
    </div>
  )
}

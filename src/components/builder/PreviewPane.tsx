import { cvActions, useCVStore } from '~/store/cv.store'
import { CVHtmlTemplate } from '~/components/templates/CVHtmlTemplates'
import type { CVTemplate } from '~/store/cv.types'

const templates: Array<{ id: CVTemplate; label: string }> = [
  { id: 'modern', label: 'Modern' },
  { id: 'classic', label: 'Classic' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'executive', label: 'Executive' },
  { id: 'technical', label: 'Technical' },
  { id: 'creative', label: 'Creative' },
  { id: 'academic', label: 'Academic' },
]

export function PreviewPane() {
  const state = useCVStore((s) => s)

  return (
    <div className="hidden overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 lg:block">
      {/* Template strip */}
      <div className="flex gap-0.5 overflow-x-auto bg-slate-50 px-2 py-1.5 dark:bg-slate-800">
        {templates.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => cvActions.setSelectedTemplate(t.id)}
            className={[
              'shrink-0 rounded px-2 py-1 text-[10px] font-medium transition-colors',
              state.selectedTemplate === t.id
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'text-slate-500 hover:bg-slate-200 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200',
            ].join(' ')}
          >
            {t.label}
          </button>
        ))}
      </div>
      {/* The CV template itself always renders on white — it's a document, intentionally not dark */}
      <div className="bg-slate-100 p-2 dark:bg-slate-900">
        <div className="aspect-[210/297] w-full overflow-hidden">
          <CVHtmlTemplate state={state} template={state.selectedTemplate} compact />
        </div>
      </div>
    </div>
  )
}

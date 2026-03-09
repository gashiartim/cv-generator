import { useCVStore } from '~/store/cv.store'
import { CVHtmlTemplate } from '~/components/templates/CVHtmlTemplates'

export function PreviewPane() {
  const state = useCVStore((s) => s)

  return (
    <div className="hidden overflow-hidden rounded-xl border border-slate-200 lg:block">
      <div className="bg-slate-50 px-3 py-2 text-xs font-medium uppercase tracking-wide text-slate-500">
        Preview — {state.selectedTemplate}
      </div>
      <div className="origin-top-left scale-[0.55] p-2" style={{ width: '182%' }}>
        <CVHtmlTemplate state={state} template={state.selectedTemplate} compact />
      </div>
    </div>
  )
}

import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useCVStore } from '~/store/cv.store'
import { CVHtmlTemplate } from '~/components/templates/CVHtmlTemplates'

type MobilePreviewModalProps = {
  open: boolean
  onClose: () => void
}

export function MobilePreviewModal({ open, onClose }: MobilePreviewModalProps) {
  const state = useCVStore((s) => s)

  // Trap body scroll while open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-900/80 backdrop-blur-sm lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="CV Preview"
    >
      {/* Header bar */}
      <div className="flex shrink-0 items-center justify-between bg-white px-4 py-3 shadow-sm">
        <span className="text-sm font-semibold text-slate-800">Preview</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <X size={18} />
        </button>
      </div>

      {/* Scrollable preview area */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto w-full max-w-md">
          <div className="aspect-[210/297] w-full overflow-hidden">
            <CVHtmlTemplate state={state} template={state.selectedTemplate} />
          </div>
        </div>
      </div>
    </div>
  )
}

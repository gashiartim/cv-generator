import { useState } from 'react'
import { Outlet, createFileRoute } from '@tanstack/react-router'
import { Eye } from 'lucide-react'
import { DevAutofillPanel } from '~/components/builder/DevAutofillPanel'
import { StepNav } from '~/components/builder/StepNav'
import { PreviewPane } from '~/components/builder/PreviewPane'
import { MobilePreviewModal } from '~/components/builder/MobilePreviewModal'
import { useHydrateCVStore } from '~/store/cv.store'
import { generateSEO, seoPresets } from '~/utils/seo'

export const Route = createFileRoute('/builder')({
  head: () => ({
    meta: generateSEO({
      ...seoPresets.builder,
      url: '/builder/personal',
    }),
  }),
  component: BuilderLayout,
})

function BuilderLayout() {
  useHydrateCVStore()
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false)

  return (
    <div className="mx-auto max-w-6xl p-4">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          {import.meta.env.DEV ? <DevAutofillPanel /> : null}
          <StepNav />
          <Outlet />
        </div>
        <div className="lg:col-span-2">
          <div className="sticky top-4">
            <PreviewPane />
          </div>
        </div>
      </div>

      {/* Mobile floating preview button */}
      <button
        type="button"
        onClick={() => setMobilePreviewOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:bg-slate-800 active:scale-95 lg:hidden"
        aria-label="Preview CV"
      >
        <Eye size={16} />
        Preview
      </button>

      <MobilePreviewModal
        open={mobilePreviewOpen}
        onClose={() => setMobilePreviewOpen(false)}
      />
    </div>
  )
}

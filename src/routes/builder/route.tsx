import { Outlet, createFileRoute } from '@tanstack/react-router'
import { StepNav } from '~/components/builder/StepNav'
import { PreviewPane } from '~/components/builder/PreviewPane'
import { useHydrateCVStore } from '~/store/cv.store'

export const Route = createFileRoute('/builder')({
  component: BuilderLayout,
})

function BuilderLayout() {
  useHydrateCVStore()

  return (
    <div className="mx-auto max-w-6xl p-4">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <StepNav />
          <Outlet />
        </div>
        <div className="lg:col-span-2">
          <div className="sticky top-4">
            <PreviewPane />
          </div>
        </div>
      </div>
    </div>
  )
}

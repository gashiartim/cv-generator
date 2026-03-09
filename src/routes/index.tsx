import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-8 px-4 text-center">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          CraftCV
        </h1>
        <p className="mx-auto max-w-lg text-lg text-slate-600 dark:text-slate-400">
          Build a professional CV in minutes. Pick a template, fill in your
          details, and download a polished PDF — completely free, no sign-up
          required.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/builder/personal"
          className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
        >
          Build My CV Free
        </Link>
        <Link
          to="/preview"
          className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          See Preview
        </Link>
      </div>

      <div className="mt-4 grid max-w-2xl grid-cols-1 gap-4 text-left sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
          <h3 className="text-sm font-semibold">Multi-Step Builder</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Guided 5-step form with live preview as you type.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
          <h3 className="text-sm font-semibold">3 Templates</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Modern, Classic, and Minimal — switch anytime.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
          <h3 className="text-sm font-semibold">One-Click PDF</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Download a polished PDF instantly. No account needed.
          </p>
        </div>
      </div>
    </div>
  )
}

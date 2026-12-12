import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'
import { BrowserServicesBoundary } from '~/app/BrowserServicesBoundary'
import { ReturningUserRedirect } from '~/cv-list'

export const Route = createFileRoute('/')({
  component: Home,
})

const features = [
  {
    title: 'Guided Multi-Step Builder',
    body: '6-step form covering personal info, summary, experience, education, skills, and certifications.',
  },
  {
    title: '7 Professional Templates',
    body: 'Modern, Classic, Minimal, Executive, Technical, Creative, and Academic — switch anytime.',
  },
  {
    title: 'Live Preview',
    body: 'See your CV update in real time as you type. Mobile-friendly preview included.',
  },
  {
    title: 'One-Click PDF Export',
    body: 'Download a polished PDF instantly. No account, no watermark, completely free.',
  },
  {
    title: 'Skill Categorization',
    body: 'Tag skills as Technical, Tools, Soft Skills, Languages, or Other for a structured layout.',
  },
  {
    title: 'Privacy First',
    body: 'Everything stays in your browser. No data is sent to any server.',
  },
]

const steps = [
  { number: '1', title: 'Fill in your details', body: 'Work through the guided steps — personal info, work history, education, and more.' },
  { number: '2', title: 'Pick a template', body: 'Choose from 7 professionally designed templates and switch anytime.' },
  { number: '3', title: 'Download your PDF', body: 'One click exports a print-ready PDF you can send to recruiters.' },
]

/** A returning user (with saved CVs) lands on the CV list. A visitor with no CVs stays on this page. */
function GoToCVListWhenReturning() {
  const navigate = useNavigate()
  const goToList = useCallback(() => void navigate({ to: '/cvs', replace: true }), [navigate])
  return (
    <BrowserServicesBoundary quiet>
      <ReturningUserRedirect onReturning={goToList} />
    </BrowserServicesBoundary>
  )
}

function Home() {
  return (
    <div className="space-y-16 px-4 pb-16">
      <GoToCVListWhenReturning />
      {/* Hero */}
      <section className="flex min-h-[55vh] flex-col items-center justify-center gap-8 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
            Build a CV that gets noticed.
          </h1>
          <p className="mx-auto max-w-lg text-lg text-slate-600 dark:text-slate-400">
            CraftCV is a free, fully client-side CV generator. Fill in your details,
            pick a template, and download a polished PDF — no sign-up required.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/cvs/new"
            className="rounded-xl bg-slate-900 px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-800 hover:shadow-lg active:scale-95 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            Build My CV — Free
          </Link>
        </div>

        <p className="text-xs text-slate-400">
          No account needed · Your data stays in your browser · 100% free
        </p>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-3xl">
        <h2 className="mb-8 text-center text-2xl font-bold">How it works</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="flex gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white dark:bg-white dark:text-slate-900">
                {step.number}
              </span>
              <div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature grid */}
      <section className="mx-auto max-w-3xl">
        <h2 className="mb-8 text-center text-2xl font-bold">Everything you need</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-slate-200 p-5 dark:border-slate-700"
            >
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-lg text-center">
        <h2 className="text-2xl font-bold">Ready to get started?</h2>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          It takes less than 10 minutes to create a professional CV.
        </p>
        <Link
          to="/cvs/new"
          className="mt-6 inline-block rounded-xl bg-slate-900 px-8 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-800 hover:shadow-lg active:scale-95 dark:bg-white dark:text-slate-900"
        >
          Build My CV — Free
        </Link>
      </section>
    </div>
  )
}

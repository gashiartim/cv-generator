import { FlaskConical, RotateCcw, WandSparkles } from 'lucide-react'
import { createId } from '~/store/cv.defaults'
import { cvActions } from '~/store/cv.store'
import type { CVState } from '~/store/cv.types'

function createDemoCVState(): CVState {
  return {
    personal: {
      name: 'Alex Morgan',
      title: 'Senior Frontend Engineer',
      email: 'alex.morgan@example.com',
      phone: '+1 415 555 0132',
      location: 'San Francisco, CA',
      linkedin: 'linkedin.com/in/alexmorgan',
      website: 'alexmorgan.dev',
    },
    summary:
      'Frontend engineer with 8+ years building performant, accessible web apps. Experienced with React, TypeScript, and design systems, with a strong focus on product quality and measurable business impact.',
    experience: [
      {
        id: createId(),
        company: 'Northstar Labs',
        role: 'Senior Frontend Engineer',
        startDate: 'Mar 2022',
        endDate: '',
        isCurrent: true,
        bullets: [
          'Led a migration from legacy SPA architecture to TanStack Router, reducing route-level bundle size by 32%.',
          'Built a shared component library used across 4 teams, cutting duplicated UI code by roughly 40%.',
          'Partnered with product and design to improve onboarding conversion by 18% through iterative UX experiments.',
        ],
      },
      {
        id: createId(),
        company: 'Atlas Commerce',
        role: 'Frontend Engineer',
        startDate: 'Jul 2018',
        endDate: 'Feb 2022',
        isCurrent: false,
        bullets: [
          'Implemented a checkout redesign that reduced checkout abandonment by 14%.',
          'Introduced automated performance budgets in CI and improved median LCP from 3.6s to 2.1s.',
          'Mentored 3 junior developers and created onboarding docs for frontend standards.',
        ],
      },
    ],
    education: [
      {
        id: createId(),
        school: 'University of Washington',
        degree: 'B.S.',
        field: 'Computer Science',
        startDate: 'Sep 2014',
        endDate: 'Jun 2018',
        gpa: '3.8 / 4.0',
        honors: 'Dean\'s List',
      },
    ],
    skills: [
      { id: createId(), name: 'React', category: 'technical' },
      { id: createId(), name: 'TypeScript', category: 'technical' },
      { id: createId(), name: 'TanStack Router', category: 'technical' },
      { id: createId(), name: 'Tailwind CSS', category: 'tools' },
      { id: createId(), name: 'Figma', category: 'tools' },
      { id: createId(), name: 'Cross-functional collaboration', category: 'soft' },
      { id: createId(), name: 'English', category: 'languages' },
      { id: createId(), name: 'Spanish', category: 'languages' },
    ],
    certifications: [
      {
        id: createId(),
        name: 'AWS Certified Cloud Practitioner',
        issuer: 'Amazon Web Services',
        date: 'Nov 2023',
        credentialId: 'AWS-CCP-27491',
        url: 'https://aws.amazon.com/certification/',
      },
    ],
    publications: [
      {
        id: createId(),
        title: 'Practical Strategies for Large-Scale Design Systems',
        journal: 'Frontend Architecture Review',
        date: '2024',
        authors: 'Alex Morgan, Jordan Lee',
        doi: '10.1234/far.2024.019',
      },
    ],
    selectedTemplate: 'modern',
  }
}

export function DevAutofillPanel() {
  if (!import.meta.env.DEV) return null

  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50/80 p-3 dark:border-amber-900/50 dark:bg-amber-950/20">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:border-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
          <FlaskConical size={12} />
          Dev only
        </span>
        <p className="text-xs text-amber-800 dark:text-amber-200">
          Quick actions for local testing
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => cvActions.replaceState(createDemoCVState())}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-amber-700"
        >
          <WandSparkles size={13} />
          Fill demo CV
        </button>
        <button
          type="button"
          onClick={() => cvActions.reset()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-200 dark:hover:bg-amber-900/50"
        >
          <RotateCcw size={13} />
          Reset
        </button>
      </div>
    </div>
  )
}

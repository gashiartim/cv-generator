import type { CVState, CVTemplate } from '~/store/cv.types'

type CVHtmlTemplateProps = {
  state: CVState
  template: CVTemplate
  compact?: boolean
}

function formatRange(startDate: string, endDate?: string, isCurrent?: boolean) {
  const start = startDate.trim() || 'Start'
  if (isCurrent) {
    return `${start} - Present`
  }

  const end = endDate?.trim() || 'End'
  return `${start} - ${end}`
}

function SectionTitle({ children }: { children: string }) {
  return <h3 className="text-xs font-semibold uppercase tracking-[0.2em]">{children}</h3>
}

function ModernTemplate({ state, compact }: Omit<CVHtmlTemplateProps, 'template'>) {
  const sizeClass = compact ? 'text-[11px]' : 'text-sm'

  return (
    <article className={`grid min-h-[620px] grid-cols-3 overflow-hidden rounded-xl border border-slate-200 bg-white ${sizeClass}`}>
      <aside className="col-span-1 bg-slate-900 p-4 text-slate-100">
        <h2 className="text-lg font-bold leading-tight">{state.personal.name || 'Your Name'}</h2>
        <p className="mt-1 text-xs text-slate-300">{state.personal.location || 'City, Country'}</p>
        <div className="mt-4 space-y-1 text-xs">
          <p>{state.personal.email || 'email@example.com'}</p>
          <p>{state.personal.phone || '+123 456 7890'}</p>
          {state.personal.linkedin ? <p>{state.personal.linkedin}</p> : null}
          {state.personal.website ? <p>{state.personal.website}</p> : null}
        </div>

        <div className="mt-5 space-y-2">
          <SectionTitle>Skills</SectionTitle>
          <div className="flex flex-wrap gap-1.5">
            {(state.skills.length ? state.skills : ['Skill']).map((skill, index) => (
              <span key={`${skill}-${index}`} className="rounded bg-slate-700 px-2 py-0.5 text-[10px]">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </aside>

      <section className="col-span-2 space-y-5 p-4 text-slate-900">
        <section className="space-y-1">
          <SectionTitle>Summary</SectionTitle>
          <p className="leading-relaxed">{state.summary || 'Professional summary goes here.'}</p>
        </section>

        <section className="space-y-2">
          <SectionTitle>Experience</SectionTitle>
          {state.experience.map((item) => (
            <div key={item.id} className="space-y-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-semibold">{item.role || 'Role'}</h4>
                  <p className="text-xs text-slate-600">{item.company || 'Company'}</p>
                </div>
                <p className="text-xs text-slate-600">
                  {formatRange(item.startDate, item.endDate, item.isCurrent)}
                </p>
              </div>
              <ul className="list-disc space-y-0.5 pl-4 text-xs">
                {(item.bullets.filter((bullet) => bullet.trim()).length
                  ? item.bullets.filter((bullet) => bullet.trim())
                  : ['Add achievement bullet']
                ).map((bullet, index) => (
                  <li key={`${item.id}-${index}`}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="space-y-2">
          <SectionTitle>Education</SectionTitle>
          {state.education.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-3">
              <div>
                <h4 className="font-semibold">{item.degree || 'Degree'}</h4>
                <p className="text-xs text-slate-600">
                  {item.school || 'School'} {item.field ? `- ${item.field}` : ''}
                </p>
              </div>
              <p className="text-xs text-slate-600">{formatRange(item.startDate, item.endDate)}</p>
            </div>
          ))}
        </section>
      </section>
    </article>
  )
}

function ClassicTemplate({ state, compact }: Omit<CVHtmlTemplateProps, 'template'>) {
  const sizeClass = compact ? 'text-[11px]' : 'text-sm'

  return (
    <article className={`min-h-[620px] rounded-xl border border-stone-200 bg-white p-6 font-serif text-stone-900 ${sizeClass}`}>
      <header className="border-b border-stone-300 pb-3">
        <h2 className="text-2xl font-semibold tracking-wide">{state.personal.name || 'Your Name'}</h2>
        <p className="mt-1 text-xs">
          {[state.personal.email, state.personal.phone, state.personal.location]
            .filter(Boolean)
            .join(' | ') || 'email@example.com | +123 456 7890 | City, Country'}
        </p>
      </header>

      <section className="mt-4 border-b border-stone-200 pb-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em]">Professional Summary</h3>
        <p className="mt-1 leading-relaxed">{state.summary || 'Professional summary goes here.'}</p>
      </section>

      <section className="mt-4 border-b border-stone-200 pb-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em]">Experience</h3>
        <div className="mt-2 space-y-3">
          {state.experience.map((item) => (
            <div key={item.id}>
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-semibold">{item.role || 'Role'}</h4>
                  <p className="text-xs">{item.company || 'Company'}</p>
                </div>
                <p className="text-xs">{formatRange(item.startDate, item.endDate, item.isCurrent)}</p>
              </div>
              <ul className="mt-1 list-disc pl-4 text-xs">
                {(item.bullets.filter((bullet) => bullet.trim()).length
                  ? item.bullets.filter((bullet) => bullet.trim())
                  : ['Add achievement bullet']
                ).map((bullet, index) => (
                  <li key={`${item.id}-${index}`}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4 border-b border-stone-200 pb-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em]">Education</h3>
        <div className="mt-2 space-y-2">
          {state.education.map((item) => (
            <div key={item.id} className="flex items-start justify-between">
              <div>
                <h4 className="font-semibold">{item.degree || 'Degree'}</h4>
                <p className="text-xs">{item.school || 'School'} {item.field ? `- ${item.field}` : ''}</p>
              </div>
              <p className="text-xs">{formatRange(item.startDate, item.endDate)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em]">Skills</h3>
        <p className="mt-1 text-xs">{state.skills.join(', ') || 'Skill, Skill, Skill'}</p>
      </section>
    </article>
  )
}

function MinimalTemplate({ state, compact }: Omit<CVHtmlTemplateProps, 'template'>) {
  const sizeClass = compact ? 'text-[11px]' : 'text-sm'

  return (
    <article className={`min-h-[620px] rounded-xl border border-zinc-200 bg-zinc-50 p-6 text-zinc-900 ${sizeClass}`}>
      <header className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">{state.personal.name || 'Your Name'}</h2>
        <p className="text-xs text-zinc-600">
          {[state.personal.location, state.personal.email, state.personal.phone]
            .filter(Boolean)
            .join(' · ') || 'City · email@example.com · +123 456 7890'}
        </p>
      </header>

      <section className="mt-6 space-y-1">
        <SectionTitle>Summary</SectionTitle>
        <p className="leading-relaxed text-zinc-800">{state.summary || 'Professional summary goes here.'}</p>
      </section>

      <section className="mt-6 space-y-2">
        <SectionTitle>Experience</SectionTitle>
        {state.experience.map((item) => (
          <div key={item.id} className="space-y-1">
            <div className="flex items-start justify-between">
              <h4 className="font-medium">{item.role || 'Role'}</h4>
              <p className="text-xs text-zinc-600">{formatRange(item.startDate, item.endDate, item.isCurrent)}</p>
            </div>
            <p className="text-xs text-zinc-600">{item.company || 'Company'}</p>
            <ul className="list-disc space-y-0.5 pl-4 text-xs">
              {(item.bullets.filter((bullet) => bullet.trim()).length
                ? item.bullets.filter((bullet) => bullet.trim())
                : ['Add achievement bullet']
              ).map((bullet, index) => (
                <li key={`${item.id}-${index}`}>{bullet}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="mt-6 space-y-2">
        <SectionTitle>Education</SectionTitle>
        {state.education.map((item) => (
          <div key={item.id} className="flex items-start justify-between">
            <div>
              <h4 className="font-medium">{item.degree || 'Degree'}</h4>
              <p className="text-xs text-zinc-600">
                {item.school || 'School'} {item.field ? `- ${item.field}` : ''}
              </p>
            </div>
            <p className="text-xs text-zinc-600">{formatRange(item.startDate, item.endDate)}</p>
          </div>
        ))}
      </section>

      <section className="mt-6">
        <SectionTitle>Skills</SectionTitle>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(state.skills.length ? state.skills : ['Skill']).map((skill, index) => (
            <span key={`${skill}-${index}`} className="rounded-full border border-zinc-300 px-2 py-0.5 text-xs">
              {skill}
            </span>
          ))}
        </div>
      </section>
    </article>
  )
}

export function CVHtmlTemplate({ state, template, compact }: CVHtmlTemplateProps) {
  if (template === 'classic') {
    return <ClassicTemplate state={state} compact={compact} />
  }

  if (template === 'minimal') {
    return <MinimalTemplate state={state} compact={compact} />
  }

  return <ModernTemplate state={state} compact={compact} />
}

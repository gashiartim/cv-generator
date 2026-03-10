import type { CVState, CVTemplate } from '~/store/cv.types'

type CVHtmlTemplateProps = {
  state: CVState
  template: CVTemplate
  compact?: boolean
}

function formatRange(startDate: string, endDate?: string, isCurrent?: boolean) {
  const start = startDate.trim() || 'Start'
  if (isCurrent) {
    return `${start} – Present`
  }
  const end = endDate?.trim() || 'End'
  return `${start} – ${end}`
}

function SectionTitle({ children }: { children: string }) {
  return <h3 className="text-xs font-semibold uppercase tracking-[0.2em]">{children}</h3>
}

// ─── Modern ──────────────────────────────────────────────────────────────────

function ModernTemplate({ state, compact }: Omit<CVHtmlTemplateProps, 'template'>) {
  const sizeClass = compact ? 'text-[11px]' : 'text-sm'
  const skillNames = state.skills.length ? state.skills : [{ id: '0', name: 'Skill', category: 'technical' as const }]

  return (
    <article className={`grid h-full w-full grid-cols-3 overflow-hidden rounded-xl border border-slate-200 bg-white ${sizeClass}`}>
      <aside className="col-span-1 bg-slate-900 p-4 text-slate-100">
        <h2 className="text-lg font-bold leading-tight">{state.personal.name || 'Your Name'}</h2>
        {state.personal.title && (
          <p className="mt-0.5 text-xs text-slate-300">{state.personal.title}</p>
        )}
        <p className="mt-1 text-xs text-slate-400">{state.personal.location || 'City, Country'}</p>
        <div className="mt-4 space-y-1 text-xs">
          <p>{state.personal.email || 'email@example.com'}</p>
          <p>{state.personal.phone || '+123 456 7890'}</p>
          {state.personal.linkedin ? <p>{state.personal.linkedin}</p> : null}
          {state.personal.website ? <p>{state.personal.website}</p> : null}
        </div>

        <div className="mt-5 space-y-2">
          <SectionTitle>Skills</SectionTitle>
          <div className="flex flex-wrap gap-1.5">
            {skillNames.map((skill) => (
              <span key={skill.id} className="rounded bg-slate-700 px-2 py-0.5 text-[10px]">
                {skill.name}
              </span>
            ))}
          </div>
        </div>

        {state.certifications.length > 0 && (
          <div className="mt-5 space-y-2">
            <SectionTitle>Certifications</SectionTitle>
            <ul className="space-y-1 text-xs">
              {state.certifications.map((cert) => (
                <li key={cert.id}>
                  <span className="font-medium">{cert.name}</span>
                  <span className="text-slate-400"> · {cert.issuer}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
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
                <p className="shrink-0 text-xs text-slate-500">
                  {formatRange(item.startDate, item.endDate, item.isCurrent)}
                </p>
              </div>
              <ul className="list-disc space-y-0.5 pl-4 text-xs">
                {(item.bullets.filter((b) => b.trim()).length
                  ? item.bullets.filter((b) => b.trim())
                  : ['Add achievement bullet']
                ).map((bullet, i) => (
                  <li key={i}>{bullet}</li>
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
                  {item.school || 'School'}{item.field ? ` – ${item.field}` : ''}
                  {item.honors ? ` · ${item.honors}` : ''}
                </p>
              </div>
              <p className="shrink-0 text-xs text-slate-500">{formatRange(item.startDate, item.endDate)}</p>
            </div>
          ))}
        </section>
      </section>
    </article>
  )
}

// ─── Classic ─────────────────────────────────────────────────────────────────

function ClassicTemplate({ state, compact }: Omit<CVHtmlTemplateProps, 'template'>) {
  const sizeClass = compact ? 'text-[11px]' : 'text-sm'
  const skillNames = state.skills.map((s) => s.name)

  return (
    <article className={`h-full w-full rounded-xl border border-stone-200 bg-white p-6 font-serif text-stone-900 ${sizeClass}`}>
      <header className="border-b border-stone-300 pb-3 text-center">
        <h2 className="text-2xl font-semibold tracking-wide">{state.personal.name || 'Your Name'}</h2>
        {state.personal.title && (
          <p className="mt-0.5 text-sm italic text-stone-600">{state.personal.title}</p>
        )}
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
                <p className="shrink-0 text-xs">{formatRange(item.startDate, item.endDate, item.isCurrent)}</p>
              </div>
              <ul className="mt-1 list-disc pl-4 text-xs">
                {(item.bullets.filter((b) => b.trim()).length
                  ? item.bullets.filter((b) => b.trim())
                  : ['Add achievement bullet']
                ).map((bullet, i) => (
                  <li key={i}>{bullet}</li>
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
                <p className="text-xs">{item.school || 'School'}{item.field ? ` – ${item.field}` : ''}</p>
              </div>
              <p className="shrink-0 text-xs">{formatRange(item.startDate, item.endDate)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em]">Skills</h3>
        <p className="mt-1 text-xs">{skillNames.join(', ') || 'Skill, Skill, Skill'}</p>
      </section>

      {state.certifications.length > 0 && (
        <section className="mt-4">
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em]">Certifications</h3>
          <div className="mt-1 space-y-1 text-xs">
            {state.certifications.map((cert) => (
              <p key={cert.id}>{cert.name} — {cert.issuer} · {cert.date}</p>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}

// ─── Minimal ─────────────────────────────────────────────────────────────────

function MinimalTemplate({ state, compact }: Omit<CVHtmlTemplateProps, 'template'>) {
  const sizeClass = compact ? 'text-[11px]' : 'text-sm'
  const skillNames = state.skills.length ? state.skills : [{ id: '0', name: 'Skill', category: 'technical' as const }]

  return (
    <article className={`h-full w-full rounded-xl border border-zinc-200 bg-zinc-50 p-6 text-zinc-900 ${sizeClass}`}>
      <header className="space-y-0.5">
        <h2 className="text-2xl font-semibold tracking-tight">{state.personal.name || 'Your Name'}</h2>
        {state.personal.title && (
          <p className="text-sm font-medium text-zinc-500">{state.personal.title}</p>
        )}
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
              <p className="shrink-0 text-xs text-zinc-500">{formatRange(item.startDate, item.endDate, item.isCurrent)}</p>
            </div>
            <p className="text-xs text-zinc-600">{item.company || 'Company'}</p>
            <ul className="list-disc space-y-0.5 pl-4 text-xs">
              {(item.bullets.filter((b) => b.trim()).length
                ? item.bullets.filter((b) => b.trim())
                : ['Add achievement bullet']
              ).map((bullet, i) => (
                <li key={i}>{bullet}</li>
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
                {item.school || 'School'}{item.field ? ` – ${item.field}` : ''}
              </p>
            </div>
            <p className="shrink-0 text-xs text-zinc-500">{formatRange(item.startDate, item.endDate)}</p>
          </div>
        ))}
      </section>

      <section className="mt-6">
        <SectionTitle>Skills</SectionTitle>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {skillNames.map((skill) => (
            <span key={skill.id} className="rounded-full border border-zinc-300 px-2 py-0.5 text-xs">
              {skill.name}
            </span>
          ))}
        </div>
      </section>
    </article>
  )
}

// ─── Executive ───────────────────────────────────────────────────────────────
// Navy sidebar, serif headers, gold accent line

function ExecutiveTemplate({ state, compact }: Omit<CVHtmlTemplateProps, 'template'>) {
  const sizeClass = compact ? 'text-[11px]' : 'text-sm'
  const skillNames = state.skills.map((s) => s.name)

  return (
    <article className={`grid h-full w-full grid-cols-3 overflow-hidden rounded-xl border border-slate-300 bg-white font-serif ${sizeClass}`}>
      {/* Sidebar */}
      <aside className="col-span-1 bg-[#1a2d4e] p-5 text-white">
        <h2 className="text-xl font-bold leading-tight">{state.personal.name || 'Your Name'}</h2>
        {state.personal.title && (
          <p className="mt-1 text-[10px] font-normal uppercase tracking-widest text-[#c9a84c]">
            {state.personal.title}
          </p>
        )}
        {/* Gold divider */}
        <div className="my-3 h-0.5 w-10 bg-[#c9a84c]" />
        <div className="space-y-1 text-xs text-slate-300">
          <p>{state.personal.email || 'email@example.com'}</p>
          <p>{state.personal.phone || '+123 456 7890'}</p>
          <p>{state.personal.location || 'City, Country'}</p>
          {state.personal.linkedin ? <p>{state.personal.linkedin}</p> : null}
          {state.personal.website ? <p>{state.personal.website}</p> : null}
        </div>

        {skillNames.length > 0 && (
          <div className="mt-5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#c9a84c]">Expertise</p>
            <ul className="mt-2 space-y-1 text-xs">
              {skillNames.map((name, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-[#c9a84c]" />
                  {name}
                </li>
              ))}
            </ul>
          </div>
        )}

        {state.certifications.length > 0 && (
          <div className="mt-5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#c9a84c]">Credentials</p>
            <ul className="mt-2 space-y-1.5 text-xs">
              {state.certifications.map((cert) => (
                <li key={cert.id}>
                  <span className="font-medium">{cert.name}</span>
                  <br />
                  <span className="text-slate-400">{cert.issuer} · {cert.date}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      {/* Main */}
      <section className="col-span-2 space-y-5 p-5">
        {state.summary && (
          <section>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#c9a84c]">Profile</p>
            <p className="mt-1 leading-relaxed text-slate-700">{state.summary}</p>
          </section>
        )}

        <section>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#c9a84c]">Career History</p>
          <div className="mt-2 space-y-4">
            {state.experience.map((item) => (
              <div key={item.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900">{item.role || 'Role'}</h4>
                    <p className="text-xs text-slate-500">{item.company || 'Company'}</p>
                  </div>
                  <p className="shrink-0 text-xs text-slate-400">
                    {formatRange(item.startDate, item.endDate, item.isCurrent)}
                  </p>
                </div>
                <ul className="mt-1.5 list-disc pl-4 text-xs text-slate-700">
                  {(item.bullets.filter((b) => b.trim()).length
                    ? item.bullets.filter((b) => b.trim())
                    : ['Add achievement bullet']
                  ).map((bullet, i) => (
                    <li key={i}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#c9a84c]">Education</p>
          <div className="mt-2 space-y-2">
            {state.education.map((item) => (
              <div key={item.id} className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-slate-900">{item.degree || 'Degree'}</h4>
                  <p className="text-xs text-slate-500">
                    {item.school || 'School'}{item.field ? ` – ${item.field}` : ''}
                    {item.honors ? ` · ${item.honors}` : ''}
                  </p>
                </div>
                <p className="shrink-0 text-xs text-slate-400">{formatRange(item.startDate, item.endDate)}</p>
              </div>
            ))}
          </div>
        </section>
      </section>
    </article>
  )
}

// ─── Technical ───────────────────────────────────────────────────────────────
// Skills grouped by category, teal accent bar, monospace elements

function TechnicalTemplate({ state, compact }: Omit<CVHtmlTemplateProps, 'template'>) {
  const sizeClass = compact ? 'text-[11px]' : 'text-sm'

  // Group skills by category
  const skillGroups: Record<string, string[]> = {}
  for (const skill of state.skills) {
    if (!skillGroups[skill.category]) skillGroups[skill.category] = []
    skillGroups[skill.category].push(skill.name)
  }
  const categoryLabels: Record<string, string> = {
    technical: 'Technical',
    tools: 'Tools & Platforms',
    soft: 'Soft Skills',
    languages: 'Languages',
    other: 'Other',
  }

  return (
    <article className={`h-full w-full overflow-hidden rounded-xl border border-slate-200 bg-white ${sizeClass}`}>
      {/* Teal accent header */}
      <header className="border-b-4 border-teal-500 bg-slate-900 px-6 py-4 text-white">
        <h2 className="text-xl font-bold">{state.personal.name || 'Your Name'}</h2>
        {state.personal.title && (
          <p className="mt-0.5 font-mono text-xs text-teal-300">{state.personal.title}</p>
        )}
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 font-mono text-xs text-slate-400">
          {state.personal.email && <span>{state.personal.email}</span>}
          {state.personal.phone && <span>{state.personal.phone}</span>}
          {state.personal.location && <span>{state.personal.location}</span>}
          {state.personal.linkedin && <span>{state.personal.linkedin}</span>}
          {state.personal.website && <span>{state.personal.website}</span>}
        </div>
      </header>

      <div className="grid grid-cols-3 gap-0">
        {/* Left: Skills */}
        <aside className="col-span-1 border-r border-slate-100 bg-slate-50 p-4 text-slate-800">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-teal-600">Skills</p>
          {Object.keys(skillGroups).length === 0 ? (
            <div className="flex flex-wrap gap-1">
              {['Skill A', 'Skill B'].map((s) => (
                <span key={s} className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] text-teal-700">
                  {s}
                </span>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {Object.entries(skillGroups).map(([cat, names]) => (
                <div key={cat}>
                  <p className="mb-1 text-[9px] font-semibold uppercase text-slate-400">
                    {categoryLabels[cat] ?? cat}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {names.map((name) => (
                      <span key={name} className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] text-teal-700">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {state.certifications.length > 0 && (
            <div className="mt-4">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-teal-600">Certs</p>
              <ul className="space-y-1 text-xs">
                {state.certifications.map((cert) => (
                  <li key={cert.id}>
                    <span className="font-medium">{cert.name}</span>
                    <br />
                    <span className="text-slate-400">{cert.date}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        {/* Right: Experience + Education */}
        <section className="col-span-2 space-y-5 p-4">
          {state.summary && (
            <section>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-teal-600">Summary</p>
              <p className="leading-relaxed text-slate-700">{state.summary}</p>
            </section>
          )}

          <section>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-teal-600">Experience</p>
            <div className="space-y-3">
              {state.experience.map((item) => (
                <div key={item.id} className="border-l-2 border-teal-200 pl-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-900">{item.role || 'Role'}</h4>
                      <p className="font-mono text-xs text-slate-500">{item.company || 'Company'}</p>
                    </div>
                    <p className="shrink-0 font-mono text-xs text-slate-400">
                      {formatRange(item.startDate, item.endDate, item.isCurrent)}
                    </p>
                  </div>
                  <ul className="mt-1 list-disc pl-4 text-xs text-slate-700">
                    {(item.bullets.filter((b) => b.trim()).length
                      ? item.bullets.filter((b) => b.trim())
                      : ['Add achievement bullet']
                    ).map((bullet, i) => (
                      <li key={i}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-teal-600">Education</p>
            <div className="space-y-2">
              {state.education.map((item) => (
                <div key={item.id} className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold">{item.degree || 'Degree'}</h4>
                    <p className="font-mono text-xs text-slate-500">
                      {item.school || 'School'}{item.field ? ` / ${item.field}` : ''}
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-xs text-slate-400">
                    {formatRange(item.startDate, item.endDate)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </section>
      </div>
    </article>
  )
}

// ─── Creative ────────────────────────────────────────────────────────────────
// Coral/orange accent, bold left border, modern asymmetric feel

function CreativeTemplate({ state, compact }: Omit<CVHtmlTemplateProps, 'template'>) {
  const sizeClass = compact ? 'text-[11px]' : 'text-sm'
  const skillNames = state.skills.length ? state.skills : [{ id: '0', name: 'Skill', category: 'technical' as const }]

  return (
    <article className={`h-full w-full overflow-hidden rounded-xl border border-orange-100 bg-white ${sizeClass}`}>
      {/* Header with coral gradient */}
      <header className="relative overflow-hidden bg-gradient-to-r from-orange-500 to-rose-500 px-6 py-5 text-white">
        <h2 className="text-2xl font-extrabold tracking-tight">{state.personal.name || 'Your Name'}</h2>
        {state.personal.title && (
          <p className="mt-0.5 text-sm font-light opacity-90">{state.personal.title}</p>
        )}
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-xs opacity-80">
          {state.personal.email && <span>{state.personal.email}</span>}
          {state.personal.phone && <span>{state.personal.phone}</span>}
          {state.personal.location && <span>{state.personal.location}</span>}
          {state.personal.linkedin && <span>{state.personal.linkedin}</span>}
          {state.personal.website && <span>{state.personal.website}</span>}
        </div>
        {/* Decorative circle */}
        <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/10" aria-hidden />
        <div className="absolute -right-4 -bottom-6 h-16 w-16 rounded-full bg-white/10" aria-hidden />
      </header>

      <div className="grid grid-cols-3">
        {/* Sidebar */}
        <aside className="col-span-1 space-y-5 border-r border-orange-100 bg-orange-50 p-4">
          <section>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-orange-600">Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {skillNames.map((skill) => (
                <span key={skill.id} className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-medium text-orange-800">
                  {skill.name}
                </span>
              ))}
            </div>
          </section>

          {state.certifications.length > 0 && (
            <section>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-orange-600">Certifications</p>
              <ul className="space-y-1 text-xs text-slate-700">
                {state.certifications.map((cert) => (
                  <li key={cert.id}><span className="font-medium">{cert.name}</span> · {cert.date}</li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-orange-600">Education</p>
            <div className="space-y-2 text-xs text-slate-700">
              {state.education.map((item) => (
                <div key={item.id}>
                  <p className="font-semibold">{item.degree || 'Degree'}</p>
                  <p className="text-slate-500">{item.school || 'School'}</p>
                  <p className="text-slate-400">{formatRange(item.startDate, item.endDate)}</p>
                </div>
              ))}
            </div>
          </section>
        </aside>

        {/* Main content */}
        <section className="col-span-2 space-y-5 p-4">
          {state.summary && (
            <section>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-orange-600">About Me</p>
              <p className="leading-relaxed text-slate-700">{state.summary}</p>
            </section>
          )}

          <section>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-orange-600">Experience</p>
            <div className="space-y-4">
              {state.experience.map((item) => (
                <div key={item.id} className="border-l-4 border-orange-300 pl-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900">{item.role || 'Role'}</h4>
                      <p className="text-xs text-orange-600">{item.company || 'Company'}</p>
                    </div>
                    <p className="shrink-0 text-xs text-slate-400">
                      {formatRange(item.startDate, item.endDate, item.isCurrent)}
                    </p>
                  </div>
                  <ul className="mt-1.5 list-disc pl-4 text-xs text-slate-600">
                    {(item.bullets.filter((b) => b.trim()).length
                      ? item.bullets.filter((b) => b.trim())
                      : ['Add achievement bullet']
                    ).map((bullet, i) => (
                      <li key={i}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </section>
      </div>
    </article>
  )
}

// ─── Academic ────────────────────────────────────────────────────────────────
// Traditional serif, publications section

function AcademicTemplate({ state, compact }: Omit<CVHtmlTemplateProps, 'template'>) {
  const sizeClass = compact ? 'text-[11px]' : 'text-sm'
  const skillNames = state.skills.map((s) => s.name)

  return (
    <article className={`h-full w-full rounded-xl border border-slate-200 bg-white p-6 font-serif text-slate-900 ${sizeClass}`}>
      <header className="border-b-2 border-slate-900 pb-4 text-center">
        <h2 className="text-2xl font-bold tracking-wide">{state.personal.name || 'Your Name'}</h2>
        {state.personal.title && (
          <p className="mt-1 text-sm italic">{state.personal.title}</p>
        )}
        <p className="mt-1 text-xs">
          {[state.personal.email, state.personal.phone, state.personal.location, state.personal.website]
            .filter(Boolean)
            .join(' | ') || 'email@example.com | City, Country'}
        </p>
      </header>

      {state.summary && (
        <section className="mt-4">
          <h3 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase tracking-widest">Research Interests / Profile</h3>
          <p className="mt-2 leading-relaxed">{state.summary}</p>
        </section>
      )}

      <section className="mt-4">
        <h3 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase tracking-widest">Experience</h3>
        <div className="mt-2 space-y-3">
          {state.experience.map((item) => (
            <div key={item.id}>
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold">{item.role || 'Role'}</h4>
                  <p className="text-xs italic">{item.company || 'Institution'}</p>
                </div>
                <p className="shrink-0 text-xs">{formatRange(item.startDate, item.endDate, item.isCurrent)}</p>
              </div>
              <ul className="mt-1 list-disc pl-5 text-xs">
                {(item.bullets.filter((b) => b.trim()).length
                  ? item.bullets.filter((b) => b.trim())
                  : ['Add bullet']
                ).map((bullet, i) => (
                  <li key={i}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4">
        <h3 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase tracking-widest">Education</h3>
        <div className="mt-2 space-y-2">
          {state.education.map((item) => (
            <div key={item.id} className="flex items-start justify-between">
              <div>
                <h4 className="font-bold">{item.degree || 'Degree'}</h4>
                <p className="text-xs italic">
                  {item.school || 'School'}{item.field ? ` – ${item.field}` : ''}
                  {item.gpa ? ` · GPA: ${item.gpa}` : ''}
                  {item.honors ? ` · ${item.honors}` : ''}
                </p>
              </div>
              <p className="shrink-0 text-xs">{formatRange(item.startDate, item.endDate)}</p>
            </div>
          ))}
        </div>
      </section>

      {state.publications && state.publications.length > 0 && (
        <section className="mt-4">
          <h3 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase tracking-widest">Publications</h3>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs">
            {state.publications.map((pub) => (
              <li key={pub.id}>
                <span className="font-medium">{pub.title}</span>.{' '}
                <span className="italic">{pub.journal}</span>.{' '}
                {pub.authors && <span>{pub.authors}. </span>}
                {pub.date}
                {pub.doi && <span> DOI: {pub.doi}</span>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {skillNames.length > 0 && (
        <section className="mt-4">
          <h3 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase tracking-widest">Skills</h3>
          <p className="mt-1 text-xs">{skillNames.join(' · ')}</p>
        </section>
      )}

      {state.certifications.length > 0 && (
        <section className="mt-4">
          <h3 className="border-b border-slate-300 pb-1 text-sm font-bold uppercase tracking-widest">Certifications</h3>
          <div className="mt-1 space-y-0.5 text-xs">
            {state.certifications.map((cert) => (
              <p key={cert.id}>{cert.name} — {cert.issuer} · {cert.date}</p>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}

// ─── Router ───────────────────────────────────────────────────────────────────

export function CVHtmlTemplate({ state, template, compact }: CVHtmlTemplateProps) {
  switch (template) {
    case 'classic':
      return <ClassicTemplate state={state} compact={compact} />
    case 'minimal':
      return <MinimalTemplate state={state} compact={compact} />
    case 'executive':
      return <ExecutiveTemplate state={state} compact={compact} />
    case 'technical':
      return <TechnicalTemplate state={state} compact={compact} />
    case 'creative':
      return <CreativeTemplate state={state} compact={compact} />
    case 'academic':
      return <AcademicTemplate state={state} compact={compact} />
    case 'modern':
    default:
      return <ModernTemplate state={state} compact={compact} />
  }
}

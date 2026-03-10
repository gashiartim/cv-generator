import { createFileRoute } from '@tanstack/react-router'
import { cvActions, useCVStore } from '~/store/cv.store'

export const Route = createFileRoute('/builder/certifications')({
  component: CertificationsStep,
})

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:border-slate-400'

function CertificationsStep() {
  const certifications = useCVStore((s) => s.certifications)

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Certifications</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Add professional certifications, licenses, and credentials.{' '}
          <span className="text-slate-400 dark:text-slate-500">Optional — skip if not applicable.</span>
        </p>
      </div>

      {certifications.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 px-4 py-8 text-center dark:border-slate-700">
          <p className="text-sm text-slate-400 dark:text-slate-500">No certifications added yet.</p>
          <button
            type="button"
            onClick={() => cvActions.addCertification()}
            className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            Add Certification
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {certifications.map((item, index) => (
            <div
              key={item.id}
              className="space-y-3 rounded-lg border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {item.name || item.issuer
                    ? `${item.name || 'Certification'} — ${item.issuer || 'Issuer'}`
                    : `Certification ${index + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => cvActions.removeCertification(item.id)}
                  className="text-xs text-red-400 hover:text-red-600"
                >
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Certification Name *</span>
                  <input type="text" value={item.name} placeholder="AWS Solutions Architect"
                    onChange={(e) => cvActions.updateCertification(item.id, { name: e.target.value })}
                    className={inputCls}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Issuing Organization *</span>
                  <input type="text" value={item.issuer} placeholder="Amazon Web Services"
                    onChange={(e) => cvActions.updateCertification(item.id, { issuer: e.target.value })}
                    className={inputCls}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Date *</span>
                  <input type="text" value={item.date} placeholder="Mar 2024"
                    onChange={(e) => cvActions.updateCertification(item.id, { date: e.target.value })}
                    className={inputCls}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Credential ID <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
                  </span>
                  <input type="text" value={item.credentialId ?? ''} placeholder="ABC-12345"
                    onChange={(e) => cvActions.updateCertification(item.id, { credentialId: e.target.value })}
                    className={inputCls}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    URL <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
                  </span>
                  <input type="url" value={item.url ?? ''} placeholder="https://verify.example.com"
                    onChange={(e) => cvActions.updateCertification(item.id, { url: e.target.value })}
                    className={inputCls}
                  />
                </label>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => cvActions.addCertification()}
            className="rounded-lg border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-500 hover:border-slate-400 hover:text-slate-700 dark:border-slate-600 dark:text-slate-400 dark:hover:border-slate-500 dark:hover:text-slate-300"
          >
            + Add another certification
          </button>
        </div>
      )}
    </div>
  )
}

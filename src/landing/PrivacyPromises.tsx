import { privacyPromises } from '~/landing/privacy-promise'
import { bodyClass, smallClass } from '~/landing/styles'

/** The privacy promise (ADR 0001): what stays in the browser and what is counted. */
export function PrivacyPromises() {
  return (
    <dl className="grid gap-x-16 md:grid-cols-2">
      {privacyPromises.map((promise) => (
        <div key={promise.title} className="flex flex-col gap-2 border-t border-band-soft/35 py-6">
          <dt className={`font-bold ${bodyClass}`}>{promise.title}</dt>
          <dd className={`max-w-[60ch] text-band-soft ${smallClass}`}>{promise.body}</dd>
        </div>
      ))}
    </dl>
  )
}

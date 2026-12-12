import { privacyPromises } from '~/landing/privacy-promise'

/** The privacy promise: a dark band, so it reads as the core of the page. */
export function PrivacyPromise() {
  return (
    <section aria-labelledby="landing-privacy" className="bg-(--band) text-(--band-ink)">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-20 sm:px-8 md:py-28">
        <header className="flex max-w-3xl flex-col gap-4">
          <p className="font-display text-sm tracking-[0.18em] text-(--band-mark) uppercase">Privacy</p>
          <h2 id="landing-privacy" className="font-display text-[clamp(2.2rem,5vw,3.75rem)] leading-[1.05] font-bold text-balance">
            Your CV stays in this browser.
          </h2>
        </header>
        <dl className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {privacyPromises.map((promise) => (
            <div key={promise.title} className="flex flex-col gap-2 border-l border-(--band-mark) pl-5">
              <dt className="font-display text-xl font-bold">{promise.title}</dt>
              <dd className="leading-relaxed text-(--band-soft)">{promise.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

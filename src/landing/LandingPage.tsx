import { ClosingCall } from '~/landing/ClosingCall'
import { Colophon } from '~/landing/Colophon'
import { FeatureList } from '~/landing/FeatureList'
import { Hero } from '~/landing/Hero'
import { PrivacyPromise } from '~/landing/PrivacyPromise'
import type { StartLinkComponent } from '~/landing/start-link'
import type { TemplatePreview } from '~/landing/template-preview'
import { templatePreviews } from '~/landing/template-previews.gen'

type LandingPageProps = {
  StartLink: StartLinkComponent
  /** Static images of the templates. The default is the generated list. */
  previews?: readonly TemplatePreview[]
}

/**
 * The landing page: what CraftCV is, its privacy promise, and one action
 * (start a CV). Static content only: it is rendered ahead of time, and it
 * loads no storage and no PDF library.
 */
export function LandingPage({ StartLink, previews = templatePreviews }: LandingPageProps) {
  return (
    <div className="landing overflow-x-clip bg-(--paper) text-(--ink)">
      <main id="main">
        <Hero StartLink={StartLink} previews={previews} />
        <FeatureList previews={previews} />
        <PrivacyPromise />
        <ClosingCall StartLink={StartLink} />
      </main>
      <Colophon />
    </div>
  )
}

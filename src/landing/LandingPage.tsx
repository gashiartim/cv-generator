import { landingCopy } from '~/landing/band-copy'
import { ClosingCall } from '~/landing/ClosingCall'
import { Colophon } from '~/landing/Colophon'
import { EditorialBand } from '~/landing/EditorialBand'
import { Hero } from '~/landing/Hero'
import { PrivacyPromises } from '~/landing/PrivacyPromises'
import { CVListSketch } from '~/landing/sketches/CVListSketch'
import { EditorSketch } from '~/landing/sketches/EditorSketch'
import { HintsSketch } from '~/landing/sketches/HintsSketch'
import { TemplatesSketch } from '~/landing/sketches/TemplatesSketch'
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
  const copy = landingCopy(previews)
  return (
    <div className="overflow-x-clip bg-canvas text-ink">
      <main id="main">
        <Hero StartLink={StartLink} previews={previews} />
        <EditorialBand id="landing-preview" copy={copy.preview} visual={<EditorSketch preview={previews[0]} />} />
        <EditorialBand id="landing-templates" copy={copy.templates} visual={<TemplatesSketch previews={previews} />} flip />
        <EditorialBand id="landing-privacy" copy={copy.cvs} visual={<CVListSketch previews={previews} />} tone="band">
          <PrivacyPromises />
        </EditorialBand>
        <EditorialBand id="landing-hints" copy={copy.hints} visual={<HintsSketch />} flip />
        <ClosingCall StartLink={StartLink} text={copy.closing} />
      </main>
      <Colophon />
    </div>
  )
}

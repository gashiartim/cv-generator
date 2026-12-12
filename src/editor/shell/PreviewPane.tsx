import { usePreviewServices } from '~/editor/services/editor-services'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { CVPreview } from '~/preview/CVPreview'

/** The live Preview of the CV that is being edited. */
export function PreviewPane() {
  const cv = useCVSelector((current) => current)
  const { renderer, reader } = usePreviewServices()
  return <CVPreview cv={cv} renderer={renderer} reader={reader} />
}

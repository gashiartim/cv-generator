import { useRenderedDocument } from '~/editor/document/rendered-document'
import { CVPreview } from '~/preview'

/** The live Preview of the CV that is being edited. */
export function PreviewPane() {
  return <CVPreview document={useRenderedDocument()} />
}

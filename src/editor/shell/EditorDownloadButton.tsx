import { useDownloadServices } from '~/editor/services/editor-services'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { primaryButtonClass } from '~/editor/ui/styles'
import { DownloadPdfButton } from '~/preview/DownloadPdfButton'

/** Downloads the PDF of the current CV. Nothing blocks it: an empty CV gives an empty PDF. */
export function EditorDownloadButton() {
  const cv = useCVSelector((current) => current)
  const { renderer, savePdf } = useDownloadServices()
  return <DownloadPdfButton cv={cv} renderer={renderer} save={savePdf} className={primaryButtonClass} />
}

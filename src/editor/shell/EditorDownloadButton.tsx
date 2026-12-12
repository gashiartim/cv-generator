import { useCallback } from 'react'
import { useAnalytics } from '~/app/analytics'
import { useDownloadServices } from '~/app/app-services'
import { useCVSelector } from '~/editor/state/editor-store-context'
import { primaryButtonClass } from '~/ui/styles'
import { DownloadPdfButton, type SavePdf } from '~/preview'

/** Downloads the PDF of the current CV. Nothing blocks it: an empty CV gives an empty PDF. */
export function EditorDownloadButton() {
  const cv = useCVSelector((current) => current)
  const { renderer, savePdf } = useDownloadServices()
  const analytics = useAnalytics()
  const save = useCallback<SavePdf>(
    (bytes, fileName) => {
      savePdf(bytes, fileName)
      analytics.event('pdf-exported')
    },
    [savePdf, analytics],
  )
  return <DownloadPdfButton cv={cv} renderer={renderer} save={save} className={primaryButtonClass} />
}

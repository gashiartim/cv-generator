import { useCallback, useEffect, useRef, useState } from 'react'
import type { Photo } from '~/cv'
import { usePhotoServices } from '~/app/app-services'
import { preparePhoto, type PhotoFile, type PhotoProblem } from '~/editor/contact/photo/prepare-photo'

export type PhotoUpload = {
  /** True while a chosen file is read and resized. */
  busy: boolean
  /** Why the last chosen file did not become the photo. */
  problem: PhotoProblem | null
  /** Reads, resizes and stores the file. Resolves true when the photo is set. */
  choose(file: PhotoFile): Promise<boolean>
}

/**
 * Turns a chosen file into the photo with the injected codec, and keeps the
 * state for the field. Only the last chosen file counts.
 */
export function usePhotoUpload(onPhoto: (photo: Photo) => void): PhotoUpload {
  const { photoCodec } = usePhotoServices()
  const [state, setState] = useState<{ busy: boolean; problem: PhotoProblem | null }>({ busy: false, problem: null })
  const latest = useRef(0)
  useEffect(() => () => void latest.current++, [])

  const choose = useCallback(
    async (file: PhotoFile) => {
      const run = ++latest.current
      setState({ busy: true, problem: null })
      const result = await preparePhoto(file, photoCodec)
      if (run !== latest.current) return false
      setState({ busy: false, problem: result.ok ? null : result.problem })
      if (result.ok) onPhoto(result.photo)
      return result.ok
    },
    [photoCodec, onPhoto],
  )

  return { ...state, choose }
}

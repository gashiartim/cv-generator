import { useMemo } from 'react'
import { setPhoto, setShowPhoto, type Photo } from '~/cv'
import { useEditCV } from '~/editor/state/editor-store-context'
import type { Removal } from '~/ui/removal/removal'

export type PhotoActions = {
  /** Adds or replaces the photo. It does not change "show photo". */
  setPhoto(photo: Photo): void
  /** Removes the photo; restore puts the same photo back. Null when there is no photo. */
  removePhoto(): Removal | null
  setShowPhoto(show: boolean): void
}

/** The editor actions on the photo of the contact details. */
export function usePhotoActions(): PhotoActions {
  const edit = useEditCV()
  return useMemo(
    () => ({
      setPhoto: (photo) => void edit((cv) => setPhoto(cv, photo)),
      removePhoto: () => {
        let removal: Removal | null = null
        edit((cv) => {
          const photo = cv.contactDetails.photo
          if (!photo) return cv
          removal = { noun: 'Photo', index: 0, restore: () => edit((current) => setPhoto(current, photo)).changed }
          return setPhoto(cv, null)
        })
        return removal
      },
      setShowPhoto: (show) => void edit((cv) => setShowPhoto(cv, show)),
    }),
    [edit],
  )
}

import type { ContactDetails } from '~/cv'

/**
 * The image formats that the PDF library can draw. The model also allows WebP,
 * which react-pdf 4.9 cannot draw (`@react-pdf/image` reads PNG and JPEG only):
 * the editor converts each photo to JPEG, and an imported WebP photo is left out.
 */
const DRAWABLE_PHOTO = /^data:image\/(png|jpeg);base64,/i

/** The photo data URL to draw, or null when the user hides the photo, has none, or it cannot be drawn. */
export function photoToShow(contact: Pick<ContactDetails, 'photo' | 'showPhoto'>): string | null {
  const dataUrl = contact.photo?.dataUrl
  if (!contact.showPhoto || !dataUrl || !DRAWABLE_PHOTO.test(dataUrl)) return null
  return dataUrl
}

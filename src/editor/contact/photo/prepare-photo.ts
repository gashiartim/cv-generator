import { isSafeImageDataUrl, type Photo } from '~/cv'
import type { PhotoCodec, SquareCrop } from '~/editor/contact/photo/photo-codec'

/** A file larger than this is refused before it is read. */
export const MAX_PHOTO_FILE_BYTES = 10 * 1024 * 1024
/** The photo is stored as a square of at most this many pixels: sharp in print at the size templates use. */
export const PHOTO_SIZE_PX = 400
/** A smaller image looks blurred in the PDF. */
export const MIN_PHOTO_SIDE_PX = 100
/**
 * The largest stored data URL (characters). The photo is stored in each CV and
 * in each backup file, so it stays small.
 */
export const MAX_PHOTO_DATA_URL_LENGTH = 150_000
/** JPEG qualities to try, best first, until the photo is small enough. */
const QUALITIES = [0.85, 0.72, 0.6] as const

export type PhotoFile = Pick<Blob, 'type' | 'size'> & Blob

export type PhotoProblem = 'not-an-image' | 'too-large' | 'unreadable' | 'too-small'

export type PreparedPhoto = { ok: true; photo: Photo } | { ok: false; problem: PhotoProblem }

/**
 * The largest centred square of an image. For a portrait image the square is
 * a little above the centre, where the face usually is.
 */
export function squareCrop(width: number, height: number): SquareCrop {
  const side = Math.min(width, height)
  const x = Math.round((width - side) / 2)
  const y = Math.round((height - side) / 3)
  return { x, y, side }
}

/**
 * Turns an image file into the stored photo: a square JPEG of at most
 * `PHOTO_SIZE_PX` pixels. JPEG, because the PDF library draws JPEG and PNG
 * only (not WebP), and a photo in JPEG is small. Never throws.
 */
export async function preparePhoto(file: PhotoFile, codec: PhotoCodec): Promise<PreparedPhoto> {
  if (!file.type.startsWith('image/')) return { ok: false, problem: 'not-an-image' }
  if (file.size > MAX_PHOTO_FILE_BYTES) return { ok: false, problem: 'too-large' }

  let image
  try {
    image = await codec.open(file)
  } catch {
    return { ok: false, problem: 'unreadable' }
  }
  try {
    const crop = squareCrop(image.width, image.height)
    if (crop.side < MIN_PHOTO_SIDE_PX) return { ok: false, problem: 'too-small' }
    const size = Math.min(PHOTO_SIZE_PX, crop.side)
    for (const quality of QUALITIES) {
      const dataUrl = await image.toJpegDataUrl(crop, size, quality)
      if (!dataUrl.startsWith('data:image/jpeg;') || !isSafeImageDataUrl(dataUrl)) break
      if (dataUrl.length <= MAX_PHOTO_DATA_URL_LENGTH) return { ok: true, photo: { dataUrl } }
    }
    return { ok: false, problem: 'unreadable' }
  } catch {
    return { ok: false, problem: 'unreadable' }
  } finally {
    image.close()
  }
}

import type { PhotoCodec, SquareCrop } from '~/editor/contact/photo/photo-codec'

export type FakeImage = {
  width: number
  height: number
  /** The data URL for each call; the default is a short JPEG data URL. */
  encode?: (crop: SquareCrop, size: number, quality: number) => string
}

export const FAKE_JPEG_DATA_URL = 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='

/** A `PhotoCodec` with no browser: each file opens as `image`, or the open fails when `image` is null. */
export function fakePhotoCodec(image: FakeImage | null = { width: 800, height: 600 }) {
  const calls: Array<{ crop: SquareCrop; size: number; quality: number }> = []
  let closed = 0
  const codec: PhotoCodec & { calls: typeof calls; closedCount: () => number } = {
    calls,
    closedCount: () => closed,
    async open() {
      if (!image) throw new Error('Not an image')
      return {
        width: image.width,
        height: image.height,
        async toJpegDataUrl(crop, size, quality) {
          calls.push({ crop, size, quality })
          return image.encode ? image.encode(crop, size, quality) : FAKE_JPEG_DATA_URL
        },
        close: () => void closed++,
      }
    },
  }
  return codec
}

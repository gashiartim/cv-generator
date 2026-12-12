import type { OpenedImage, PhotoCodec } from '~/editor/contact/photo/photo-codec'

/**
 * The browser implementation of `PhotoCodec`: `createImageBitmap` reads the
 * file (with its orientation) and a canvas draws and encodes it. All work is
 * local: the image never leaves the browser (ADR 0001).
 */
export const browserPhotoCodec: PhotoCodec = {
  async open(file: Blob): Promise<OpenedImage> {
    const bitmap = await createImageBitmap(file)
    return {
      width: bitmap.width,
      height: bitmap.height,
      async toJpegDataUrl(crop, size, quality) {
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const context = canvas.getContext('2d')
        if (!context) throw new Error('No 2D canvas')
        // JPEG has no transparency: a transparent PNG gets a white background, not black.
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, size, size)
        context.imageSmoothingEnabled = true
        context.imageSmoothingQuality = 'high'
        context.drawImage(bitmap, crop.x, crop.y, crop.side, crop.side, 0, 0, size, size)
        return canvas.toDataURL('image/jpeg', quality)
      },
      close: () => bitmap.close(),
    }
  },
}

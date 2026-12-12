/**
 * The image work that needs a browser: read an image file, draw a part of it
 * at a new size, encode it. The app edge gives the browser implementation
 * (`src/app/browser-photo-codec.ts`); tests give a fake (`testing/fake-photo-codec.ts`). The photo never leaves
 * the browser: nothing here sends data.
 */

/** A square part of an image, in image pixels. */
export type SquareCrop = { x: number; y: number; side: number }

export interface OpenedImage {
  /** In pixels, after the orientation of the file is applied. */
  readonly width: number
  readonly height: number
  /** Draws `crop` into a square of `size` × `size` pixels on white, and encodes it as a JPEG data URL. */
  toJpegDataUrl(crop: SquareCrop, size: number, quality: number): Promise<string>
  /** Frees the image. */
  close(): void
}

export interface PhotoCodec {
  /** Rejects when the file cannot be read as an image. */
  open(file: Blob): Promise<OpenedImage>
}

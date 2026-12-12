/**
 * The port for the image work of the photo, a neutral module: the editor uses
 * it and the app edge implements it, so neither imports the other for it.
 * Import from `~/photo-port` only (tests: `~/photo-port/testing/fake-photo-codec`).
 */
export type { OpenedImage, PhotoCodec, SquareCrop } from '~/photo-port/photo-codec'

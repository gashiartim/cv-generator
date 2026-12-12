import { describe, expect, it } from 'vitest'
import {
  MAX_PHOTO_DATA_URL_LENGTH,
  MAX_PHOTO_FILE_BYTES,
  PHOTO_SIZE_PX,
  preparePhoto,
  squareCrop,
} from '~/editor/contact/photo/prepare-photo'
import { FAKE_JPEG_DATA_URL, fakePhotoCodec } from '~/editor/contact/photo/testing/fake-photo-codec'

const file = (type: string, size = 1000) => ({ type, size }) as Blob

describe('squareCrop', () => {
  it('takes the centred square of a landscape image', () => {
    expect(squareCrop(800, 600)).toEqual({ x: 100, y: 0, side: 600 })
  })

  it('takes a square a little above the centre of a portrait image', () => {
    expect(squareCrop(600, 900)).toEqual({ x: 0, y: 100, side: 600 })
  })
})

describe('preparePhoto', () => {
  it('makes a square JPEG of at most the photo size', async () => {
    const codec = fakePhotoCodec({ width: 3000, height: 2000 })
    const result = await preparePhoto(file('image/webp'), codec)
    expect(result).toEqual({ ok: true, photo: { dataUrl: FAKE_JPEG_DATA_URL } })
    expect(codec.calls[0]).toMatchObject({ crop: { x: 500, y: 0, side: 2000 }, size: PHOTO_SIZE_PX })
    expect(codec.closedCount()).toBe(1)
  })

  it('does not make a small image larger', async () => {
    const codec = fakePhotoCodec({ width: 240, height: 300 })
    await preparePhoto(file('image/png'), codec)
    expect(codec.calls[0]?.size).toBe(240)
  })

  it('refuses a file that is not an image, before it is read', async () => {
    const codec = fakePhotoCodec()
    expect(await preparePhoto(file('application/pdf'), codec)).toEqual({ ok: false, problem: 'not-an-image' })
    expect(await preparePhoto(file(''), codec)).toEqual({ ok: false, problem: 'not-an-image' })
    expect(codec.calls).toEqual([])
  })

  it('refuses a file that is too large, before it is read', async () => {
    const codec = fakePhotoCodec()
    expect(await preparePhoto(file('image/jpeg', MAX_PHOTO_FILE_BYTES + 1), codec)).toEqual({
      ok: false,
      problem: 'too-large',
    })
    expect(codec.calls).toEqual([])
  })

  it('reports an image that the browser cannot read', async () => {
    expect(await preparePhoto(file('image/heic'), fakePhotoCodec(null))).toEqual({ ok: false, problem: 'unreadable' })
  })

  it('refuses an image that is too small to look sharp', async () => {
    const codec = fakePhotoCodec({ width: 80, height: 400 })
    expect(await preparePhoto(file('image/png'), codec)).toEqual({ ok: false, problem: 'too-small' })
    expect(codec.closedCount()).toBe(1)
  })

  it('lowers the JPEG quality until the photo is small enough to store', async () => {
    const big = `data:image/jpeg;base64,${'A'.repeat(MAX_PHOTO_DATA_URL_LENGTH)}`
    const codec = fakePhotoCodec({
      width: 1000,
      height: 1000,
      encode: (_crop, _size, quality) => (quality > 0.8 ? big : FAKE_JPEG_DATA_URL),
    })
    expect(await preparePhoto(file('image/jpeg'), codec)).toEqual({ ok: true, photo: { dataUrl: FAKE_JPEG_DATA_URL } })
    expect(codec.calls.map((call) => call.quality)).toEqual([0.85, 0.72])
  })

  it('never stores a result that is not an inline JPEG', async () => {
    const codec = fakePhotoCodec({ width: 500, height: 500, encode: () => 'data:image/png;base64,AAAA' })
    expect(await preparePhoto(file('image/png'), codec)).toEqual({ ok: false, problem: 'unreadable' })
  })

  it('reports a failed encode and frees the image', async () => {
    const codec = fakePhotoCodec({
      width: 500,
      height: 500,
      encode: () => {
        throw new Error('No canvas')
      },
    })
    expect(await preparePhoto(file('image/png'), codec)).toEqual({ ok: false, problem: 'unreadable' })
    expect(codec.closedCount()).toBe(1)
  })
})

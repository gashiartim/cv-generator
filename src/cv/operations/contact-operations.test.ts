import { describe, expect, it } from 'vitest'
import {
  addLink,
  moveLink,
  removeLink,
  setPhoto,
  setShowPhoto,
  updateContactDetails,
  updateLink,
  type CV,
  createId,
} from '~/cv'
import { blankCV, deepFreeze } from '~/cv/testing/test-helpers'

function withLinks(): CV {
  let cv = blankCV()
  cv = addLink(cv, createId, 'https://linkedin.com/in/jane', 'LinkedIn')
  cv = addLink(cv, createId, 'https://github.com/jane')
  cv = addLink(cv, createId, 'https://jane.dev', 'Portfolio')
  return deepFreeze(cv)
}

const urls = (cv: CV) => cv.contactDetails.links.map((link) => link.url)

describe('contact details operations', () => {
  it('changes only the given text fields', () => {
    const cv = updateContactDetails(deepFreeze(blankCV()), { name: 'Jane Doe', email: 'jane@example.com' })

    expect(cv.contactDetails).toMatchObject({ name: 'Jane Doe', email: 'jane@example.com', phone: '' })
  })

  it('adds links at the end, with an optional label', () => {
    const cv = withLinks()

    expect(cv.contactDetails.links.map(({ url, label }) => ({ url, label }))).toEqual([
      { url: 'https://linkedin.com/in/jane', label: 'LinkedIn' },
      { url: 'https://github.com/jane', label: '' },
      { url: 'https://jane.dev', label: 'Portfolio' },
    ])
  })

  it('updates, removes and moves a link', () => {
    const cv = withLinks()
    const [first, second] = cv.contactDetails.links

    expect(updateLink(cv, second!.id, { label: 'GitHub' }).contactDetails.links[1]?.label).toBe('GitHub')
    expect(urls(removeLink(cv, first!.id))).toEqual(['https://github.com/jane', 'https://jane.dev'])
    expect(urls(moveLink(cv, first!.id, 2))).toEqual([
      'https://github.com/jane',
      'https://jane.dev',
      'https://linkedin.com/in/jane',
    ])
  })

  it('returns the same CV for an unknown link id', () => {
    const cv = withLinks()

    expect(updateLink(cv, 'missing', { url: 'x' })).toBe(cv)
    expect(removeLink(cv, 'missing')).toBe(cv)
    expect(moveLink(cv, 'missing', 0)).toBe(cv)
  })

  it('sets and removes the photo, and shows or hides it', () => {
    const cv = deepFreeze(blankCV())
    const withPhoto = setPhoto(cv, { dataUrl: 'data:image/png;base64,AAAA' })

    expect(withPhoto.contactDetails.photo).toEqual({ dataUrl: 'data:image/png;base64,AAAA' })
    expect(withPhoto.contactDetails.showPhoto).toBe(false)
    expect(setShowPhoto(withPhoto, true).contactDetails.showPhoto).toBe(true)
    expect(setPhoto(withPhoto, null).contactDetails.photo).toBeNull()
  })
})

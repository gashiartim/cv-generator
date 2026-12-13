import { describe, expect, it } from 'vitest'
import { LOCAL_SITE_URL, readInstanceSettings, type InstanceEnv } from '~/utils/instance-settings'

const BUILD = { requireSiteUrl: true }
const DEV = { requireSiteUrl: false }

function settings(env: InstanceEnv, options = BUILD) {
  const result = readInstanceSettings(env, options)
  if (!result.ok) throw new Error(`expected settings, got: ${result.message}`)
  return result.settings
}

function failure(env: InstanceEnv, options = BUILD): string {
  const result = readInstanceSettings(env, options)
  if (result.ok) throw new Error('expected an error')
  return result.message
}

describe('readInstanceSettings: site address', () => {
  it.each([
    ['https://cv.example.org', 'https://cv.example.org'],
    ['https://cv.example.org/', 'https://cv.example.org'],
    ['  https://cv.example.org/  ', 'https://cv.example.org'],
    ['http://localhost:4000', 'http://localhost:4000'],
    ['https://CV.Example.org', 'https://cv.example.org'],
    ['http://[::1]:8080', 'http://[::1]:8080'],
    ['https://[2001:db8::1]/', 'https://[2001:db8::1]'],
    ['https://bücher.example', 'https://xn--bcher-kva.example'],
  ])('accepts %j as %j (no trailing slash)', (value, expected) => {
    expect(settings({ VITE_SITE_URL: value }).siteUrl).toBe(expected)
  })

  it.each([[undefined], [''], ['   ']])('stops a build when it is missing (%j), and names the variable', (value) => {
    const message = failure({ VITE_SITE_URL: value })
    expect(message).toContain('VITE_SITE_URL is not set')
    expect(message).toContain('VITE_SITE_URL=https://')
  })

  it('uses the local address when it is missing and no build needs it', () => {
    expect(settings({}, DEV).siteUrl).toBe(LOCAL_SITE_URL)
  })

  it.each([
    ['cv.example.org'],
    ['not a url'],
    ['ftp://cv.example.org'],
    ['javascript:alert(1)'],
    ['https://cv.example.org/app'],
    ['https://cv.example.org//'],
    ['https://cv.example.org/?a=1'],
    ['https://cv.example.org/#top'],
    ['https://user:secret@cv.example.org'],
  ])('rejects %j in a build and in dev', (value) => {
    for (const options of [BUILD, DEV]) {
      const message = failure({ VITE_SITE_URL: value }, options)
      expect(message).toContain('VITE_SITE_URL is not valid')
    }
  })
})

describe('readInstanceSettings: author', () => {
  const SITE = { VITE_SITE_URL: 'https://cv.example.org' }

  it('has no author when the name is absent or blank, also with a url', () => {
    expect(settings(SITE).author).toBeNull()
    expect(settings({ ...SITE, VITE_SITE_AUTHOR_NAME: '  ' }).author).toBeNull()
    expect(settings({ ...SITE, VITE_SITE_AUTHOR_URL: 'https://example.org' }).author).toBeNull()
  })

  it('has the name alone when the url is absent', () => {
    expect(settings({ ...SITE, VITE_SITE_AUTHOR_NAME: ' Jane Doe ' }).author).toEqual({ name: 'Jane Doe' })
  })

  it('has the name and the url when both are set', () => {
    expect(
      settings({ ...SITE, VITE_SITE_AUTHOR_NAME: 'Jane Doe', VITE_SITE_AUTHOR_URL: 'https://example.org' }).author,
    ).toEqual({ name: 'Jane Doe', url: 'https://example.org/' })
  })

  it('rejects an author url that is not an absolute http(s) url, or that has a user name or password', () => {
    for (const url of ['example.org', 'javascript:alert(1)', 'https://user:secret@example.org', 'https://user@example.org']) {
      const message = failure({ ...SITE, VITE_SITE_AUTHOR_NAME: 'Jane Doe', VITE_SITE_AUTHOR_URL: url })
      expect(message).toContain('VITE_SITE_AUTHOR_URL is not valid')
    }
  })
})

import type { IncomingMessage, ServerResponse } from 'node:http'
import { describe, expect, it, vi } from 'vitest'
import { siteFiles } from '../src/utils/site-files.ts'
import { siteFilesMiddleware } from './site-files.ts'

function request(url: string) {
  const headers: Record<string, string> = {}
  let body: string | undefined
  const response = {
    setHeader: (name: string, value: string) => void (headers[name] = value),
    end: (text: string) => void (body = text),
  } as unknown as ServerResponse
  const next = vi.fn()
  const files = vi.fn(() => siteFiles('https://cv.example.org'))
  siteFilesMiddleware(files)({ url } as IncomingMessage, response, next)
  return { headers, body: () => body, next }
}

describe('siteFilesMiddleware', () => {
  it.each([
    ['/robots.txt', 'text/plain; charset=utf-8', 'Sitemap: https://cv.example.org/sitemap.xml'],
    ['/sitemap.xml', 'application/xml; charset=utf-8', '<loc>https://cv.example.org/</loc>'],
  ])('serves %s with its content type', (url, contentType, text) => {
    const result = request(url)
    expect(result.next).not.toHaveBeenCalled()
    expect(result.headers['Content-Type']).toBe(contentType)
    expect(result.body()).toContain(text)
  })

  it.each(['/', '/cvs', '/constructor', '/toString', '/__proto__', '/hasOwnProperty'])('passes %s on', (url) => {
    const result = request(url)
    expect(result.next).toHaveBeenCalledOnce()
    expect(result.body()).toBeUndefined()
  })
})

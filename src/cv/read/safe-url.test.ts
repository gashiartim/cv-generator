import { describe, expect, it } from 'vitest'
import { createId, readCV } from '~/cv'
import { isSafeLinkUrl } from '~/cv/read/safe-url'

/**
 * The check follows the browser URL parser: it removes ASCII tab and newline
 * anywhere, and C0 control characters and spaces at the start and the end,
 * before it reads the scheme. Character references ("&colon;") are not
 * decoded here: the editor escapes "&", so they stay literal text.
 */
describe('isSafeLinkUrl', () => {
  it.each([
    ['javascript:alert(1)'],
    ['JaVaScRiPt:alert(1)'],
    ['java\tscript:alert(1)'],
    ['java\nscript:alert(1)'],
    ['java\rscript:alert(1)'],
    ['j\ta\nv\ra\tscript:alert(1)'],
    ['javascript\t:alert(1)'],
    ['\u0000javascript:alert(1)'],
    ['\u0001javascript:alert(1)'],
    ['\u001fjavascript:alert(1)'],
    ['\u000bjavascript:alert(1)'],
    ['\u000cjavascript:alert(1)'],
    ['   javascript:alert(1)'],
    [' \t\n javascript:alert(1)'],
    ['javascript:alert(1)\u0000'],
    [' javascript:alert(1)'],
    ['﻿javascript:alert(1)'],
    ['java\u0000script:alert(1)'],
    ['vbscript:msgbox(1)'],
    ['VBScript:msgbox(1)'],
    ['data:text/html,<script>alert(1)</script>'],
    ['data:image/png;base64,AAAA'],
    ['blob:https://example.com/1234'],
    ['file:///etc/passwd'],
    ['ftp://example.com'],
    ['tel:+123'],
  ])('rejects %j', (url) => {
    expect(isSafeLinkUrl(url)).toBe(false)
  })

  it.each([
    ['https://jane.dev'],
    ['HTTPS://JANE.DEV/Path?q=1#x'],
    ['http://jane.dev'],
    ['mailto:jane@example.com'],
    ['MAILTO:jane@example.com'],
    ['jane.dev'],
    ['github.com/jane'],
    ['/relative/path'],
    ['?query'],
    ['#fragment'],
    // Scheme-relative: the browser uses the page scheme (https).
    ['//jane.dev'],
    ['  https://jane.dev  '],
    ['https://jane.dev/\npath'],
    ['\thttps://jane.dev'],
    // Literal text: character references are not decoded.
    ['javascript&colon;alert(1)'],
    ['javascript&#58;alert(1)'],
    [''],
  ])('accepts %j', (url) => {
    expect(isSafeLinkUrl(url)).toBe(true)
  })

  it('readCV removes a span link with a tab in the scheme', () => {
    const cv = readCV(
      {
        schemaVersion: 3,
        id: 'a',
        sections: [{ id: 's', type: 'summary', content: { text: [{ text: 'x', href: 'java\tscript:alert(document.domain)' }] } }],
      },
      { now: '2026-01-01T00:00:00.000Z', newId: createId },
    )
    expect(JSON.stringify(cv?.sections[0])).not.toContain('script')
  })
})

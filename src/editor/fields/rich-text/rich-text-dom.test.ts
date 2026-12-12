// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import type { RichText } from '~/cv'
import { isValidLinkInput } from '~/editor/fields/rich-text/link-input'
import { richTextFromDom, richTextToHtml, sameRichText } from '~/editor/fields/rich-text/rich-text-dom'

function element(html: string): HTMLElement {
  const div = document.createElement('div')
  div.innerHTML = html
  return div
}

describe('rich text and the editable HTML', () => {
  it('gives the same rich text after a round trip', () => {
    const text: RichText = [
      { text: 'Led ' },
      { text: 'five', bold: true, italic: true },
      { text: ' people at ' },
      { text: 'Acme', href: 'https://acme.com', bold: true },
    ]
    expect(richTextFromDom(element(richTextToHtml(text)), { multiline: false })).toEqual(text)
  })

  it('escapes the text, so it is never markup', () => {
    const html = richTextToHtml([{ text: '<img src=x onerror=alert(1)> & "q"' }])
    expect(html).toBe('&lt;img src=x onerror=alert(1)&gt; &amp; &quot;q&quot;')
  })

  it('drops links that are not web or email addresses', () => {
    expect(richTextFromDom(element('<a href="javascript:alert(1)">x</a>'), { multiline: false })).toEqual([{ text: 'x' }])
  })

  it('reads b/i tags and bold/italic inline styles, and drops other markup', () => {
    const root = element('<span style="font-weight: 700">a</span><span style="font-style: italic">b</span><u>c</u>')
    expect(richTextFromDom(root, { multiline: false })).toEqual([
      { text: 'a', bold: true },
      { text: 'b', italic: true },
      { text: 'c' },
    ])
  })

  it('keeps line breaks in a multiline field and removes the break that browsers add at the end', () => {
    expect(richTextFromDom(element('One<br>Two<div>Three</div><br>'), { multiline: true })).toEqual([
      { text: 'One\nTwo\nThree' },
    ])
    expect(richTextToHtml([{ text: 'One\nTwo' }])).toBe('One<br>Two')
  })

  it('makes line breaks spaces in a single-line field, and non-breaking spaces normal spaces', () => {
    expect(richTextFromDom(element('One<br>Two&nbsp;three'), { multiline: false })).toEqual([{ text: 'One Two three' }])
  })

  it('compares rich text by content', () => {
    expect(sameRichText([{ text: 'a' }, { text: 'b' }], [{ text: 'ab' }])).toBe(true)
    expect(sameRichText([{ text: 'a', bold: true }], [{ text: 'a' }])).toBe(false)
  })
})

describe('isValidLinkInput (the link form rule on top of isSafeLinkUrl)', () => {
  it.each([
    ['https://acme.com', true],
    ['http://acme.com', true],
    ['mailto:jane@acme.com', true],
    ['acme.com/jobs', true],
    ['javascript:alert(1)', false],
    ['data:text/html,x', false],
    ['', false],
    ['two words', false],
    ['  JavaScript:alert(1)', false],
  ])('%s → %s', (url, expected) => {
    expect(isValidLinkInput(url)).toBe(expected)
  })
})

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/** WCAG 2.4.7: no style may hide the focus ring of a keyboard user. */
describe('focus styles (app.css)', () => {
  const css = readFileSync(join(import.meta.dirname, 'app.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const rules = Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g), ([, selector, body]) => ({
    selector: selector!.trim(),
    body: body!,
  }))

  it('removes the outline only where the focus is not from the keyboard (:not(:focus-visible))', () => {
    const hidden = rules.filter(({ body }) => /outline:\s*(none|0)\b/.test(body))
    expect(hidden.length).toBeGreaterThan(0)
    for (const { selector } of hidden) expect(selector).toMatch(/:not\(:focus-visible\)$/)
  })

  it('shows a ring on a page heading that took the focus after a key press', () => {
    expect(rules.some(({ selector, body }) => selector === "h1[tabindex='-1']:focus-visible" && /outline-2/.test(body))).toBe(true)
  })
})

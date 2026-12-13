// @vitest-environment happy-dom
import { cleanup, render } from '@testing-library/react'
import axe from 'axe-core'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { LandingPage } from '~/landing'

afterEach(cleanup)

function StartLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a href="/cvs/new" className={className}>
      {children}
    </a>
  )
}

describe('landing page accessibility (axe, one input of the WCAG 2.2 AA check)', () => {
  it('has no axe violations of the WCAG A and AA rules that work without layout', async () => {
    const { container } = render(<LandingPage StartLink={StartLink} />)
    const result = await axe.run(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      // Colour contrast needs real layout and CSS: it is measured in the browser (a11y audit).
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(result.violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`)).toEqual([])
  })
})

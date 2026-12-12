import { describe, expect, it } from 'vitest'
import { blank, withContact } from '~/hints/testing/cv-builders'
import { contactReachableRule } from '~/hints/rules/contact-reachable'

const facts = { pageCount: 1 }

describe('contactReachableRule', () => {
  it.each([
    { name: 'no email and no phone', changes: {}, hints: 1 },
    { name: 'only spaces', changes: { email: '  ', phone: ' ' }, hints: 1 },
    { name: 'an email', changes: { email: 'a@b.dev' }, hints: 0 },
    { name: 'a phone', changes: { phone: '+44 20 7946 0000' }, hints: 0 },
    { name: 'both', changes: { email: 'a@b.dev', phone: '123' }, hints: 0 },
  ])('$name gives $hints hint(s)', ({ changes, hints }) => {
    expect(contactReachableRule.check(withContact(blank(), changes), facts)).toHaveLength(hints)
  })

  it('points to the email field of the contact details', () => {
    const [hint] = contactReachableRule.check(blank(), facts)
    expect(hint).toMatchObject({
      id: 'contact-reachable',
      ruleId: 'contact-reachable',
      target: { scope: 'contact-details', field: 'email' },
    })
    expect(hint?.message).toContain('email or a phone number')
  })
})

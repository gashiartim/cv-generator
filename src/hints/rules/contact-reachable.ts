import type { HintRule } from '~/hints/hint-rule'

export const CONTACT_REACHABLE_RULE_ID = 'contact-reachable'

/** Issue #16: "no email and no phone". One hint when both are empty. */
export const contactReachableRule: HintRule = {
  id: CONTACT_REACHABLE_RULE_ID,
  check: (cv) => {
    const { email, phone } = cv.contactDetails
    if (email.trim() !== '' || phone.trim() !== '') return []
    return [
      {
        id: CONTACT_REACHABLE_RULE_ID,
        ruleId: CONTACT_REACHABLE_RULE_ID,
        message: 'Add an email or a phone number to the contact details, so that an employer can reach you.',
        target: { scope: 'contact-details', label: 'Contact details', field: 'email' },
      },
    ]
  },
}

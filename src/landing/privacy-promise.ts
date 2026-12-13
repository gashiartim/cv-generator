export type PrivacyPromise = { title: string; body: string }

/**
 * The privacy promise (ADR 0001). The analytics line is the policy: it is
 * true of a build with analytics off (the default) and of a build with Umami
 * on (`src/app/umami-analytics.ts`).
 */
export const privacyPromises: readonly PrivacyPromise[] = [
  {
    title: 'No account, no server copy',
    body: 'CraftCV has no accounts and no server that stores CVs. Your CVs are saved in the storage of this browser, on this device.',
  },
  {
    title: 'Nothing you write is uploaded',
    body: 'The PDF is made in your browser. Fonts come from CraftCV itself, not from a third-party service.',
  },
  {
    title: 'You keep the copy',
    body: 'If you clear the site data of this browser, your CVs are deleted. Export a backup file to keep a copy. When you open a CV, CraftCV asks the browser to keep its data.',
  },
  {
    title: 'What we count',
    body: 'If this site counts use, it counts only pages opened and named actions such as “PDF downloaded”, with Umami on our own server. No cookies and never any CV content. When your browser sends Do Not Track or Global Privacy Control, nothing is counted.',
  },
]

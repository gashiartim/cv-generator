/** The browser fields of the two privacy signals. */
export type PrivacySignals = {
  doNotTrack?: string | null
  globalPrivacyControl?: boolean
}

/**
 * True when the user asks sites not to track them: Do Not Track ("1" or
 * "yes") or Global Privacy Control. Then the app loads no analytics.
 */
export function hasPrivacySignal(signals: PrivacySignals | undefined): boolean {
  if (!signals) return false
  return signals.globalPrivacyControl === true || signals.doNotTrack === '1' || signals.doNotTrack === 'yes'
}

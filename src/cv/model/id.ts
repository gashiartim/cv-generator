export type IdFactory = () => string

function formatUuid(bytes: Uint8Array): string {
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function randomBytes(): Uint8Array {
  const bytes = new Uint8Array(16)
  const crypto = globalThis.crypto as Crypto | undefined
  if (crypto && typeof crypto.getRandomValues === 'function') return crypto.getRandomValues(bytes)
  for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
  return bytes
}

/**
 * The default id factory, for the edge of the app. `crypto.randomUUID` exists
 * only in secure contexts (HTTPS, localhost), so there is a fallback to a
 * version 4 UUID from `getRandomValues` (or Math.random as the last option).
 */
export const createId: IdFactory = () => {
  const crypto = globalThis.crypto as Crypto | undefined
  if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = randomBytes()
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80
  return formatUuid(bytes)
}

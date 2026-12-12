export type IdFactory = () => string

export const createId: IdFactory = () => globalThis.crypto.randomUUID()

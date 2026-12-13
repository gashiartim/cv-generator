import type { IdFactory } from '~/cv/model/id'

/**
 * Small readers for data of unknown shape. Each reader returns a value of the
 * correct type and never throws.
 */
export type UnknownRecord = Record<string, unknown>

export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function field(raw: unknown, key: string): unknown {
  return isRecord(raw) ? raw[key] : undefined
}

export function readString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return fallback
}

export function readNullableString(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

export function readBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

export function readOneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.find((item) => item === value) ?? fallback
}

export function readList<T>(value: unknown, readItem: (raw: unknown) => T | null): T[] {
  if (!Array.isArray(value)) return []
  const items: T[] = []
  for (const raw of value) {
    const item = readItem(raw)
    if (item !== null) items.push(item)
  }
  return items
}

export function readId(value: unknown, newId: IdFactory): string {
  return typeof value === 'string' && value !== '' ? value : newId()
}

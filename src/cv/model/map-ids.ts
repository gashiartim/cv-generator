/**
 * A deep copy in which each `id` field (a string) gets the value of mapId. It
 * walks all parts of a CV, so a new section or entry type needs no change here.
 */
export function mapIds<T>(value: T, mapId: (id: string) => string): T {
  if (Array.isArray(value)) return value.map((item) => mapIds(item, mapId)) as T
  if (typeof value !== 'object' || value === null) return value
  const copy: Record<string, unknown> = {}
  for (const [key, child] of Object.entries(value)) {
    copy[key] = key === 'id' && typeof child === 'string' ? mapId(child) : mapIds(child, mapId)
  }
  return copy as T
}

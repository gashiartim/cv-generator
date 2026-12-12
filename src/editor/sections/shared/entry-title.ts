/**
 * The title of an entry in its header: the filled parts joined by commas
 * ("BSc, Computer Science"), or a hint with the entry number when no part
 * is filled yet ("Entry 2 (no degree yet)").
 */
export function entryTitleFrom(index: number, missing: string, ...parts: readonly string[]): string {
  const filled = parts.map((part) => part.trim()).filter((part) => part !== '')
  return filled.length > 0 ? filled.join(', ') : `Entry ${index + 1} (no ${missing} yet)`
}

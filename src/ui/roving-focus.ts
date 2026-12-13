/**
 * The keys of a one-row group with one Tab stop (the ARIA tabs and toolbar
 * patterns): Left and Right move to the previous and next item (around at
 * the ends), Home and End to the first and last item. Gives the index to move
 * to, or null for any other key.
 */
export function rovingIndex(key: string, current: number, count: number): number | null {
  if (count <= 0) return null
  switch (key) {
    case 'ArrowRight':
      return (current + 1) % count
    case 'ArrowLeft':
      return (current - 1 + count) % count
    case 'Home':
      return 0
    case 'End':
      return count - 1
    default:
      return null
  }
}

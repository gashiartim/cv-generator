/** A piece of a word. `hyphen: null` tells the PDF library to add no hyphen at a break here. */
export type WordPart = { string: string; hyphen: null }

/** Words up to this length are kept whole: a hyphen or a split in a normal word breaks the text that an ATS reads. */
export const MAX_WHOLE_WORD_LENGTH = 24

/**
 * The break points of one word for the PDF line breaker. A normal word has no
 * break point. A word longer than one line (for example a long URL) can break
 * after any character, with no hyphen added, so no text is cut off.
 */
export function wordBreaks(word: string): Array<string | WordPart> {
  if (word.length <= MAX_WHOLE_WORD_LENGTH) return [word]
  return Array.from(word, (character) => ({ string: character, hyphen: null }))
}

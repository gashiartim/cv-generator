/** The characters that end one skill name when the user types or pastes a list. */
const SEPARATORS = /[,;\n\r\t]/
const LAST_SEPARATOR = /[,;\n\r\t][^,;\n\r\t]*$/

/** True when the text holds more than one skill name (for example a pasted list). */
export function hasSkillSeparator(text: string): boolean {
  return SEPARATORS.test(text)
}

/** The index of the last separator in the text, or -1 when it has none. */
export function lastSeparatorIndex(text: string): number {
  return text.search(LAST_SEPARATOR)
}

/** The skill names in a typed or pasted list: "React, CSS;\nGo" gives ["React", "CSS", "Go"]. Empty names are left out. */
export function splitSkillNames(text: string): string[] {
  return text
    .split(SEPARATORS)
    .map((name) => name.trim().replace(/\s+/g, ' '))
    .filter((name) => name !== '')
}

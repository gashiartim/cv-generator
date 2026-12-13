import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

/** The `src` folder. */
export const SRC = join(import.meta.dirname, '..')

/** The source files (no tests) of a folder of `src`, with their code without comments. */
export function moduleFiles(dir: string): Array<{ file: string; text: string }> {
  const root = join(SRC, dir)
  const walk = (path: string): string[] =>
    readdirSync(path, { withFileTypes: true }).flatMap((item) => {
      const child = join(path, item.name)
      if (item.isDirectory()) return item.name === 'testing' ? [] : walk(child)
      return /\.tsx?$/.test(item.name) && !item.name.includes('.test.') ? [child] : []
    })
  return walk(root).map((file) => ({ file: relative(SRC, file), text: withoutComments(readFileSync(file, 'utf8')) }))
}

/** The code without comments, so a name in a comment is not a use. */
export function withoutComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
}

/** A static import or re-export (`import … from`, `export … from`, not a dynamic `import()`) of a module that matches the pattern. */
export function staticFrom(pattern: string): RegExp {
  return new RegExp(`^\\s*(import|export)\\s[^(;]*?from\\s+['"]${pattern}`, 'm')
}

/** The folders of `src` (not the generated route tree). */
export function srcFolders(): string[] {
  return readdirSync(SRC, { withFileTypes: true })
    .filter((item) => item.isDirectory())
    .map((item) => item.name)
}

export function offenders(files: Array<{ file: string; text: string }>, pattern: RegExp, allowed: (file: string) => boolean = () => false) {
  return files.filter(({ file, text }) => !allowed(file) && pattern.test(text)).map(({ file }) => file)
}

/**
 * A static import or re-export of a `~/` module that is not in the allowed
 * list. An entry is a folder of `src` (`'cv'`) or one file of it (`'app/app-services'`).
 */
export function importOutside(allowed: readonly string[]): RegExp {
  return staticFrom(`~/(?!(${allowed.join('|')})(/|['"]))`)
}

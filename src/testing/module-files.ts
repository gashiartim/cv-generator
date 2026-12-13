import { readdirSync, readFileSync } from 'node:fs'
import { join, posix, relative } from 'node:path'

/** The `src` folder. */
export const SRC = join(import.meta.dirname, '..')

export type SourceFile = {
  /** The path relative to `src`, with `/` (for example `editor/shell/EditorScreen.tsx`). */
  file: string
  /** The code without comments. */
  text: string
}

/** The source files (no tests, no `testing/` folder) of a folder of `src`, with their code without comments. */
export function moduleFiles(dir: string): SourceFile[] {
  const root = join(SRC, dir)
  const walk = (path: string): string[] =>
    readdirSync(path, { withFileTypes: true }).flatMap((item) => {
      const child = join(path, item.name)
      if (item.isDirectory()) return item.name === 'testing' ? [] : walk(child)
      return /\.tsx?$/.test(item.name) && !item.name.includes('.test.') ? [child] : []
    })
  return walk(root).map((file) => ({
    file: relative(SRC, file).split('\\').join('/'),
    text: withoutComments(readFileSync(file, 'utf8')),
  }))
}

/** The code without comments, so a name in a comment is not a use. */
export function withoutComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
}

/** One import of a source file. */
export type ModuleImport = {
  /**
   * The module. A relative path is resolved to its `~/` form (`../backup/x`
   * in `editor/a.ts` gives `~/backup/x`); a path that climbs out of `src`
   * gives `~/../…`. A package name stays as it is.
   */
  specifier: string
  /**
   * `static`: `import … from`, `import type … from`, `export … from` and the
   * side-effect `import 'x'`. `dynamic`: `import('x')`, also in a type.
   */
  form: 'static' | 'dynamic'
  /** `import type … from` or `export type … from`. */
  typeOnly: boolean
}

const STATIC_FROM = /^\s*(import|export)(\s+type\b)?[^;'"()=]*?\bfrom\s*['"]([^'"]+)['"]/gm
const SIDE_EFFECT = /^\s*import\s*['"]([^'"]+)['"]/gm
const DYNAMIC = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g

/** Resolves a relative specifier of `file` (a path relative to `src`) to its `~/` form. */
export function resolveSpecifier(specifier: string, file?: string): string {
  if (!specifier.startsWith('./') && !specifier.startsWith('../')) return specifier
  if (file === undefined) return specifier
  return `~/${posix.normalize(posix.join(posix.dirname(file), specifier))}`
}

/** All imports in the code (without comments) of `file`. Without `file`, relative specifiers stay as they are. */
export function importsIn(text: string, file?: string): ModuleImport[] {
  const found: ModuleImport[] = []
  for (const match of text.matchAll(STATIC_FROM)) {
    found.push({ specifier: resolveSpecifier(match[3]!, file), form: 'static', typeOnly: match[2] !== undefined })
  }
  for (const match of text.matchAll(SIDE_EFFECT)) {
    found.push({ specifier: resolveSpecifier(match[1]!, file), form: 'static', typeOnly: false })
  }
  for (const match of text.matchAll(DYNAMIC)) {
    found.push({ specifier: resolveSpecifier(match[1]!, file), form: 'dynamic', typeOnly: false })
  }
  return found
}

/** A check of one source file: a `RegExp` (on the code) or an import rule. */
export type SourceCheck = { test(text: string, file?: string): boolean }

export type ImportOptions = {
  /** Also `import('x')`. Default true. */
  dynamic?: boolean
  /** Also `import type` and `export type`. Default true. */
  types?: boolean
}

/**
 * An import (of any form, see `ModuleImport`) of a module that matches the
 * pattern. The pattern is a regular expression that starts at the start of
 * the specifier; the specifier is followed by `'`, so `['"]` can mark its end.
 */
export function importOf(pattern: string, { dynamic = true, types = true }: ImportOptions = {}): SourceCheck {
  const matches = new RegExp(`^${pattern}`)
  return {
    test: (text, file) =>
      importsIn(text, file).some(
        (found) =>
          (dynamic || found.form === 'static') && (types || !found.typeOnly) && matches.test(`${found.specifier}'`),
      ),
  }
}

/** A static import or re-export (not a dynamic `import()`) of a module that matches the pattern. */
export function staticFrom(pattern: string): SourceCheck {
  return importOf(pattern, { dynamic: false })
}

/**
 * An import (of any form, also relative and dynamic) of a `~/` module that is
 * not in the allowed list. An entry is a folder of `src` (`'cv'`) or one file
 * of it (`'app/app-services'`).
 */
export function importOutside(allowed: readonly string[]): SourceCheck {
  return importOf(`~/(?!(${allowed.join('|')})(/|['"]))`)
}

/** The folders of `src` (not the generated route tree). */
export function srcFolders(): string[] {
  return readdirSync(SRC, { withFileTypes: true })
    .filter((item) => item.isDirectory())
    .map((item) => item.name)
}

/** The files that fail the check (an import rule, or a `RegExp` on the code). */
export function offenders(files: SourceFile[], check: SourceCheck, allowed: (file: string) => boolean = () => false) {
  return files.filter(({ file, text }) => !allowed(file) && check.test(text, file)).map(({ file }) => file)
}

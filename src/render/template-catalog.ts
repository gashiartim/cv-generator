import type { FontPairId, TemplateId } from '~/cv'

/** What the UI shows of a template (the gallery). No layout code, so no PDF library. */
export type TemplateSummary = {
  id: TemplateId
  name: string
  /** The font pair of the style option "default" for this template. */
  defaultFontPairId: FontPairId
  /** True when the template draws the photo of the contact details (it has a photo position). */
  showsPhoto: boolean
}

/** The list of templates for the UI. Templates come from the registry, so a new template shows with no change here. */
export interface TemplateCatalog {
  list(): Promise<readonly TemplateSummary[]>
}

/**
 * The catalog of the registry in `templates/registry.ts`. The registry imports
 * the layouts (and react-pdf), so it loads with a dynamic `import()` on the
 * first call; the same chunk as the browser renderer.
 */
export function createLazyTemplateCatalog(): TemplateCatalog {
  let summaries: Promise<readonly TemplateSummary[]> | null = null
  return {
    list() {
      summaries ??= import('~/render/templates/registry').then(
        ({ templates }) => templates.map(({ id, name, defaultFontPairId, showsPhoto }) => ({
          id,
          name,
          defaultFontPairId,
          showsPhoto: showsPhoto ?? false,
        })),
        (error: unknown) => {
          summaries = null
          throw error
        },
      )
      return summaries
    },
  }
}

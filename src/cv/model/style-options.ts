export const DENSITIES = ['compact', 'normal', 'relaxed'] as const
export type Density = (typeof DENSITIES)[number]

/**
 * Font pair ids are resolved by the render module. The model keeps the id only,
 * so that a new font pair needs no change here.
 */
export type FontPairId = string

export type StyleOptions = {
  accentColor: string
  fontPairId: FontPairId
  density: Density
}

export const DEFAULT_STYLE_OPTIONS: StyleOptions = {
  accentColor: '#2563eb',
  fontPairId: 'default',
  density: 'normal',
}

export function createDefaultStyleOptions(): StyleOptions {
  return { ...DEFAULT_STYLE_OPTIONS }
}

/** Template ids are resolved by the render module, for the same reason as font pair ids. */
export type TemplateId = string

export const DEFAULT_TEMPLATE_ID: TemplateId = 'modern'

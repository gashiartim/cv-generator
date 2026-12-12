import { DEFAULT_STYLE_OPTIONS } from '~/cv'

export type AccentPreset = {
  /** The colour name in the UI. */
  name: string
  /** `#rrggbb`. Each preset has a contrast of at least 4.5:1 on the white page (`accent-presets.test.ts`). */
  color: string
}

/** The fixed accent colours of the style options. The first one is the default accent colour. */
export const accentPresets: readonly AccentPreset[] = [
  { name: 'Blue', color: DEFAULT_STYLE_OPTIONS.accentColor },
  { name: 'Teal', color: '#0f766e' },
  { name: 'Green', color: '#15803d' },
  { name: 'Purple', color: '#7c3aed' },
  { name: 'Pink', color: '#be185d' },
  { name: 'Red', color: '#b91c1c' },
  { name: 'Brown', color: '#b45309' },
  { name: 'Graphite', color: '#334155' },
]

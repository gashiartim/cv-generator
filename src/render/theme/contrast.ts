/**
 * Colour contrast as WCAG 2.2 defines it (relative luminance, contrast ratio).
 * Pure functions. The editor uses them to keep accent text on the white CV page readable.
 */

/** WCAG 2.2 AA minimum for normal-size text (success criterion 1.4.3). */
export const MIN_TEXT_CONTRAST = 4.5

/** The CV page is always white. */
export const PAGE_COLOR = '#ffffff'

const HEX_COLOR = /^#([0-9a-f]{6})$/i

type Rgb = readonly [number, number, number]

/** True for a colour in the form `#rrggbb`. */
export function isHexColor(value: string): boolean {
  return HEX_COLOR.test(value)
}

function parse(color: string): Rgb | null {
  const match = HEX_COLOR.exec(color)
  if (!match) return null
  const value = Number.parseInt(match[1]!, 16)
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff]
}

function toHex(rgb: Rgb): string {
  return `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`
}

function linear(channel: number): number {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function luminance([red, green, blue]: Rgb): number {
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue)
}

function ratio(a: Rgb, b: Rgb): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

/** The contrast ratio of two `#rrggbb` colours, from 1 to 21. Null when a colour is not valid. */
export function contrastRatio(foreground: string, background: string): number | null {
  const a = parse(foreground)
  const b = parse(background)
  return a && b ? ratio(a, b) : null
}

/**
 * The colour, or the lightest darker shade of the same hue, that has at least
 * `minimum` contrast on `background`. Gives the colour unchanged when it is
 * already readable, and null when it is not a valid colour.
 */
export function readableShade(color: string, background = PAGE_COLOR, minimum = MIN_TEXT_CONTRAST): string | null {
  const rgb = parse(color)
  const back = parse(background)
  if (!rgb || !back) return null
  if (ratio(rgb, back) >= minimum) return color.toLowerCase()
  const shade = (keep: number): Rgb => [rgb[0] * keep, rgb[1] * keep, rgb[2] * keep]
  // Binary search of the largest factor toward black that is still readable.
  let low = 0
  let high = 1
  for (let step = 0; step < 24; step++) {
    const middle = (low + high) / 2
    if (ratio(shade(middle), back) >= minimum) low = middle
    else high = middle
  }
  // Rounding to whole channel values can lower the ratio a little: step down until it is readable.
  let keep = low
  let result = toHex(shade(keep))
  while (keep > 0 && ratio(parse(result)!, back) < minimum) {
    keep = Math.max(0, keep - 0.005)
    result = toHex(shade(keep))
  }
  return result
}

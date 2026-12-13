/**
 * Text colours of Sidebar, computed from the accent colour. The style options
 * allow any hex colour as accent, so no text colour is fixed: each one is
 * checked against its background for the WCAG contrast of normal text.
 */

/** WCAG 2.2 AA contrast for normal text. */
export const MIN_TEXT_CONTRAST = 4.5

type Rgb = readonly [number, number, number]

const WHITE: Rgb = [255, 255, 255]
const BLACK: Rgb = [0, 0, 0]

function parseHex(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

function toHex(rgb: Rgb): string {
  return `#${rgb.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}

/** `from` moved by `amount` (0 to 1) toward `to`, rounded to whole channels (as the hex colour that is drawn). */
function mix(from: Rgb, to: Rgb, amount: number): Rgb {
  const channel = (index: 0 | 1 | 2) => Math.round(from[index] + (to[index] - from[index]) * amount)
  return [channel(0), channel(1), channel(2)]
}

function channelLuminance(channel: number): number {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function luminance([red, green, blue]: Rgb): number {
  return 0.2126 * channelLuminance(red) + 0.7152 * channelLuminance(green) + 0.0722 * channelLuminance(blue)
}

function ratio(a: Rgb, b: Rgb): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

/** The WCAG contrast ratio of two hex colours (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  return ratio(parseHex(a), parseHex(b))
}

/** The most that `color` moves toward `toward` (in steps) while its contrast on `background` stays readable. */
function softestReadable(color: Rgb, toward: Rgb, background: Rgb, maxAmount: number): Rgb {
  const STEPS = 20
  let best = color
  for (let step = 1; step <= STEPS; step++) {
    const candidate = mix(color, toward, (maxAmount * step) / STEPS)
    if (ratio(candidate, background) < MIN_TEXT_CONTRAST) break
    best = candidate
  }
  return best
}

/**
 * `color` on `background`, made darker (or lighter on a dark background) only
 * as much as it needs for readable text. A colour that is readable stays as it is.
 */
function readableOn(color: Rgb, background: Rgb): Rgb {
  if (ratio(color, background) >= MIN_TEXT_CONTRAST) return color
  const toward = luminance(background) > 0.5 ? BLACK : WHITE
  const STEPS = 40
  for (let step = 1; step <= STEPS; step++) {
    const candidate = mix(color, toward, step / STEPS)
    if (ratio(candidate, background) >= MIN_TEXT_CONTRAST) return candidate
  }
  return toward
}

export type SidebarPalette = {
  /** The background of the narrow column: the accent colour itself. */
  background: string
  /** Text on the background: white, or black when white is not readable. */
  text: string
  /** Secondary text on the background, softer than `text` but still readable. */
  muted: string
  /** Thin lines on the background (no text). */
  rule: string
  /** Accent text on the white main column (titles, links). */
  accentOnWhite: string
}

/**
 * The colours of Sidebar for one accent colour. White text when it is
 * readable on the accent, else black: one of the two always has a contrast of
 * at least 4.58:1, for every colour.
 */
export function sidebarPalette(accent: string): SidebarPalette {
  const background = parseHex(accent)
  const text = ratio(WHITE, background) >= MIN_TEXT_CONTRAST ? WHITE : BLACK
  return {
    background: toHex(background),
    text: toHex(text),
    muted: toHex(softestReadable(text, background, background, 0.3)),
    rule: toHex(mix(text, background, 0.6)),
    accentOnWhite: toHex(readableOn(background, WHITE)),
  }
}

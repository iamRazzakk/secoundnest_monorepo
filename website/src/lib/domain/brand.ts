/** A garage brand colour is only trusted as a plain hex value, so it can never inject CSS or markup. */
export function safeBrandColor(color: string | null | undefined): string | null {
  return color && /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : null
}

/** Home-screen label: the garage name, or its first word when the name is too long for an icon. */
export function shortAppName(name: string, max = 12): string {
  const trimmed = name.trim()
  if (trimmed.length <= max) return trimmed
  const first = trimmed.split(/\s+/)[0]
  return first.length <= max ? first : first.slice(0, max)
}

type Rgb = [number, number, number]

function parseHex(hex: string): Rgb {
  let h = hex.replace('#', '')
  if (h.length === 3 || h.length === 4) h = [...h.slice(0, 3)].map((c) => c + c).join('')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb
}

const toHex = (rgb: Rgb) =>
  `#${rgb
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`

function luminance([r, g, b]: Rgb): number {
  const lin = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

/** WCAG 2 contrast ratio between two hex colours (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(parseHex(a)), luminance(parseHex(b))].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const mix = (from: Rgb, to: Rgb, t: number): Rgb => from.map((c, i) => c + (to[i] - c) * t) as Rgb

/** Move `color` toward `target` in small steps until it reaches `ratio` against `against`. */
function nudge(color: string, target: Rgb, against: string, ratio: number): string {
  const rgb = parseHex(color)
  for (let t = 0; t <= 1; t += 0.02) {
    const candidate = toHex(mix(rgb, target, t))
    if (contrastRatio(candidate, against) >= ratio) return candidate
  }
  return toHex(target)
}

const WHITE = '#ffffff'
const INK = '#17181c'
/** Lightest page surface in light mode and a tinted card in dark mode: the worst cases for brand text. */
const LIGHT_SURFACE = '#f4ece8'
const DARK_SURFACE = '#272a30'

/** White or near-black text, whichever reads better on `bg`. */
export function readableOn(bg: string): string {
  return contrastRatio(bg, WHITE) >= contrastRatio(bg, INK) ? WHITE : INK
}

export interface BrandPalette {
  light: { primary: string; foreground: string }
  dark: { primary: string; foreground: string }
}

/**
 * Turn a garage's brand colour into --primary tokens that pass WCAG AA (4.5:1) both as text on
 * the page and as a button background, in light and dark mode. Colours that already pass are
 * kept; others are darkened (light mode) or lightened (dark mode) just enough.
 */
export function brandPalette(color: string): BrandPalette {
  const light = nudge(color, [0, 0, 0], LIGHT_SURFACE, 4.5)
  const dark = nudge(color, [255, 255, 255], DARK_SURFACE, 4.5)
  return {
    light: { primary: light, foreground: readableOn(light) },
    dark: { primary: dark, foreground: readableOn(dark) },
  }
}

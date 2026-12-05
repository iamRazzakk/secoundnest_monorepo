/** Relative luminance (WCAG) of a #rrggbb colour. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const isHexColor = (value: string) => /^#[0-9a-fA-F]{6}$/.test(value)

/** True when white text on this colour falls below 3:1 (WCAG large text / UI). */
export const isLightColor = (hex: string) => isHexColor(hex) && 1.05 / (luminance(hex) + 0.05) < 3

/** Text colour to put on the brand colour: white when it reads well, near-black otherwise. */
export const foregroundFor = (hex: string) => (isLightColor(hex) ? '#18181b' : '#ffffff')

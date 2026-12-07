import { describe, expect, it } from 'vitest'
import { brandPalette, contrastRatio, safeBrandColor, shortAppName } from './brand'

describe('safeBrandColor', () => {
  it('accepts hex colours', () => {
    expect(safeBrandColor('#0f6a6e')).toBe('#0f6a6e')
    expect(safeBrandColor('#fff')).toBe('#fff')
  })

  it('rejects anything else', () => {
    expect(safeBrandColor('red')).toBeNull()
    expect(safeBrandColor('#fff;}body{display:none')).toBeNull()
    expect(safeBrandColor(null)).toBeNull()
  })
})

describe('shortAppName', () => {
  it('keeps short names and shortens long ones to the first word', () => {
    expect(shortAppName('Ace Motors')).toBe('Ace Motors')
    expect(shortAppName('Speedline Motors')).toBe('Speedline')
    expect(shortAppName('Supercalifragilistic Garage')).toBe('Supercalifra')
  })
})

describe('brandPalette', () => {
  const LIGHT_BG = '#ffffff'
  const DARK_BG = '#141619'

  it.each(['#b4421a', '#0f6a6e', '#ffd400', '#0a1a4f', '#e11d48', '#777'])(
    '%s stays readable as text and as a button in both themes',
    (color) => {
      const { light, dark } = brandPalette(color)
      expect(contrastRatio(light.primary, LIGHT_BG)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(light.primary, light.foreground)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(dark.primary, DARK_BG)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(dark.primary, dark.foreground)).toBeGreaterThanOrEqual(4.5)
    },
  )

  it('keeps a brand colour that already passes in light mode', () => {
    expect(brandPalette('#0f6a6e').light).toEqual({ primary: '#0f6a6e', foreground: '#ffffff' })
  })
})

describe('contrastRatio', () => {
  it('matches the WCAG reference values', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#fff', '#fff')).toBe(1)
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
  })
})

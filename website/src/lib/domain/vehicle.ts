/**
 * Format an Indian registration number for display: "ka01ab1234" -> "KA 01 AB 1234".
 * Falls back to the cleaned uppercase string for formats it does not recognise (e.g. BH series).
 */
export function formatRegNumber(input: string): string {
  const clean = input.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const match = clean.match(/^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{1,4})$/)
  if (!match) return clean
  return match.slice(1).filter(Boolean).join(' ')
}

/** Normalise for storage and comparison: no spaces, uppercase. */
export function normalizeRegNumber(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

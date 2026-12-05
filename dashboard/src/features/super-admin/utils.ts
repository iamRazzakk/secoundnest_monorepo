export const formatGb = (mb: number, digits = 1) => `${(mb / 1024).toFixed(digits)} GB`

export const usagePct = (usedMb: number, quotaMb: number) =>
  quotaMb > 0 ? Math.round((usedMb / quotaMb) * 100) : 0

export async function copyText(text: string) {
  await navigator.clipboard.writeText(text)
}

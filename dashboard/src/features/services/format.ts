import { formatInr } from '@/lib/domain'

/** 90 -> "1 hr 30 min". */
export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return `${m} min`
  return m ? `${h} hr ${m} min` : `${h} hr`
}

export const formatPrice = (paise: number) => (paise === 0 ? 'Free' : formatInr(paise))

/** Paise to the rupee string shown in the price field: 49900 -> "499", 49950 -> "499.50". */
export const toRupeeInput = (paise: number) =>
  paise % 100 === 0 ? String(paise / 100) : (paise / 100).toFixed(2)

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' })

/** "5 min ago", "2 hr ago", "yesterday". */
export function timeAgo(iso: string): string {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000
  const abs = Math.abs(seconds)
  if (abs < 60) return 'just now'
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), 'hour')
  return rtf.format(Math.round(seconds / 86400), 'day')
}

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const dateTimeFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const shortDateTimeFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
})
const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' })

/** "12 Nov 2026". */
export const formatDate = (iso: string) => dateFormat.format(new Date(iso))

/** "12 Nov 2026, 9:05 pm". */
export const formatDateTime = (iso: string) => dateTimeFormat.format(new Date(iso))

/** "12 Nov, 9:05 pm" (no year), for recent activity. */
export const formatShortDateTime = (iso: string) => shortDateTimeFormat.format(new Date(iso))

/** "Nov 2026". */
export const formatMonth = (iso: string) => monthFormat.format(new Date(iso))

/** "9876543210" -> "+91 98765 43210". */
export const formatPhone = (phone: string) =>
  /^\d{10}$/.test(phone) ? `+91 ${phone.slice(0, 5)} ${phone.slice(5)}` : phone

/** Lower-case alphanumerics only, for loose search matching ("MH 12" matches "mh12"). */
export const searchable = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '')

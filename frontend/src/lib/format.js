const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const TBC = 'To Be Confirmed'

export const peso = (amount) => `₱${Number(amount).toLocaleString()}`

/** "2027-03-14" -> "Sun, Mar 14, 2027". Anything else (e.g. "To Be Confirmed") is returned as is. */
export function formatDate(value) {
  if (!value || !ISO_DATE.test(value)) return value || TBC
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-PH', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/** "14:30" -> "2:30 PM" */
export function formatTime(value) {
  if (!value) return ''
  const [h, m] = value.split(':').map(Number)
  return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** "10:00 AM - 6:00 PM", "From 10:00 AM", or "To Be Confirmed" */
export function formatTimeRange(start, end) {
  if (start && end) return `${formatTime(start)} – ${formatTime(end)}`
  if (start) return `From ${formatTime(start)}`
  return TBC
}

export function formatDateTime(iso) {
  return iso
    ? new Date(iso).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })
    : '—'
}

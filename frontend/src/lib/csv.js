// A phone-number-like value (+63 917 123 4567) is safe to leave as it is.
const PLAIN_NUMBER = /^[+-]?[\d\s().-]+$/
const FORMULA_START = /^[=+\-@\t\r]/

/**
 * One CSV cell. Text that a spreadsheet could run as a formula (starts with = + - @) gets a
 * leading apostrophe, because tenants type some of this text themselves.
 */
function cell(value) {
  let text = value === null || value === undefined ? '' : String(value)
  if (!PLAIN_NUMBER.test(text) && FORMULA_START.test(text)) text = `'${text}`
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export const toCsv = (headers, rows) =>
  [headers, ...rows].map((row) => row.map(cell).join(',')).join('\r\n')

/** Save text as a .csv file. The BOM makes Excel read it as UTF-8 (so the peso sign survives). */
export function downloadCsv(filename, csv) {
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

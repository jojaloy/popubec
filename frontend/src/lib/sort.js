/** Compare two table values: numbers numerically, everything else as text ("T2" before "T10"). */
export function compareValues(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a ?? '').localeCompare(String(b ?? ''), undefined, { numeric: true })
}

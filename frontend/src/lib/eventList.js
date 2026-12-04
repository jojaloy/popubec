import { matches } from './search.js'

const NO_DATE = '9999-99-99' // events with "To Be Confirmed" dates go last
const dateKey = (event) => (/^\d{4}-\d{2}-\d{2}$/.test(event.date) ? event.date : NO_DATE)
const byName = (a, b) => a.name.localeCompare(b.name)

export const SORTS = [
  { value: 'soonest', label: 'Soonest first' },
  { value: 'latest', label: 'Latest first' },
  { value: 'name', label: 'A to Z' },
  { value: 'tents', label: 'Most tents available' },
]

/** Events matching the search text and the status chip ('all' keeps every status). */
export function filterEvents(events, { query = '', status = 'all' } = {}) {
  return events.filter(
    (e) =>
      (status === 'all' || e.status === status) && matches(query, e.name, e.venue, e.description),
  )
}

/** A sorted copy. `availableOf(event)` gives the free tents, used by the 'tents' sort. */
export function sortEvents(events, mode, availableOf = () => 0) {
  const list = [...events]
  switch (mode) {
    case 'latest':
      return list.sort((a, b) => {
        const [x, y] = [dateKey(a), dateKey(b)]
        if (x === NO_DATE && y !== NO_DATE) return 1
        if (y === NO_DATE && x !== NO_DATE) return -1
        return y.localeCompare(x) || byName(a, b)
      })
    case 'name':
      return list.sort(byName)
    case 'tents':
      return list.sort((a, b) => availableOf(b) - availableOf(a) || byName(a, b))
    default:
      return list.sort((a, b) => dateKey(a).localeCompare(dateKey(b)) || byName(a, b))
  }
}

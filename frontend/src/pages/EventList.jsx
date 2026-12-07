import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { Button, Card, Input, Select, StatusBadge } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { SORTS, filterEvents, sortEvents } from '../lib/eventList'
import { EVENT_STATUSES } from '../lib/events'
import { formatDate, formatTimeRange } from '../lib/format'
import { summarizeTents } from '../lib/tents'

const PAGE_SIZE = 9

/** Browse every event: search, filter by status, sort, and load more as the list grows. */
export default function EventList() {
  const { events, tentsOf } = useApp()
  const { role } = useAuth()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('soonest')
  const [limit, setLimit] = useState(PAGE_SIZE)

  const free = (event) => summarizeTents(tentsOf(event.id)).available
  const results = sortEvents(filterEvents(events, { query, status }), sort, free)
  const shown = results.slice(0, limit)

  // One chip per status that actually exists, with how many events it holds.
  const chips = [
    { value: 'all', label: 'All', count: events.length },
    ...EVENT_STATUSES.map((s) => ({
      value: s,
      label: s,
      count: events.filter((e) => e.status === s).length,
    })).filter((chip) => chip.count > 0),
  ]

  // Any change to the search, chips or sort starts again from the first page of results.
  const change = (setter) => (value) => {
    setter(value)
    setLimit(PAGE_SIZE)
  }
  const clear = () => {
    setQuery('')
    setStatus('all')
    setLimit(PAGE_SIZE)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Events"
        subtitle="Browse every pop-up event and see how many tents are still free."
        action={
          role === 'Admin' && (
            <Link to="/admin/events">
              <Button variant="ghost">Manage events</Button>
            </Link>
          )
        }
      />

      <Card className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
          <Input
            label="Search events"
            placeholder="Name, location or description"
            value={query}
            onChange={(e) => change(setQuery)(e.target.value)}
          />
          <Select label="Sort by" value={sort} onChange={(e) => change(setSort)(e.target.value)}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>

        {chips.length > 2 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
            {chips.map((chip) => (
              <button
                key={chip.value}
                type="button"
                aria-pressed={status === chip.value}
                onClick={() => change(setStatus)(chip.value)}
                className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                  status === chip.value
                    ? 'border-rose bg-rose text-white shadow-xs'
                    : 'border-cocoa/15 bg-paper text-cocoa/80 hover:border-cocoa/30 hover:bg-cocoa/5'
                }`}
              >
                {chip.label} ({chip.count})
              </button>
            ))}
          </div>
        )}
      </Card>

      {results.length ? (
        <>
          <p className="text-xs font-medium text-cocoa/60" aria-live="polite">
            Showing {shown.length} of {results.length} event{results.length === 1 ? '' : 's'}
          </p>
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((event) => (
              <li key={event.id} className="flex">
                <EventCard event={event} tents={summarizeTents(tentsOf(event.id))} />
              </li>
            ))}
          </ul>
          {shown.length < results.length && (
            <div className="pt-2 text-center">
              <Button variant="ghost" onClick={() => setLimit(limit + PAGE_SIZE)}>
                Show more ({results.length - shown.length} left)
              </Button>
            </div>
          )}
        </>
      ) : (
        <Card className="py-10 text-center text-sm text-cocoa/70">
          {events.length ? (
            <>
              No events match your search.{' '}
              <button
                type="button"
                onClick={clear}
                className="cursor-pointer font-semibold text-rose hover:underline"
              >
                Clear filters
              </button>
            </>
          ) : (
            'No events yet. Check back soon for the next pop-up.'
          )}
        </Card>
      )}
    </div>
  )
}

function EventCard({ event, tents }) {
  const { total, available } = tents
  const open = event.status === 'Published'
  const full = open && total > 0 && available === 0
  const percentFree = total ? Math.round((available / total) * 100) : 0

  return (
    <Card className="flex w-full flex-col overflow-hidden p-0 transition-all duration-150 hover:border-rose/30 hover:shadow-md">
      {event.image && <img src={event.image} alt="" className="h-40 w-full object-cover" />}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg leading-snug">
            <Link to={`/event/${event.id}`} className="hover:text-rose hover:underline">
              {event.name}
            </Link>
          </h2>
          <StatusBadge status={event.status} />
        </div>

        <p className="mt-1.5 text-sm font-medium text-cocoa/85">
          {formatDate(event.date)} · {formatTimeRange(event.startTime, event.endTime)}
        </p>
        <p className="text-sm text-cocoa/65">{event.venue}</p>
        {event.description && (
          <p className="mt-2.5 line-clamp-2 text-sm text-cocoa/75">{event.description}</p>
        )}

        <div className="mt-auto pt-4">
          {open && (
            <div className="mb-3 rounded-xl bg-paper/70 p-2.5">
              <div
                className="h-2 overflow-hidden rounded-full bg-cocoa/10"
                role="img"
                aria-label={`${available} of ${total} tents available`}
              >
                <div
                  className={`h-full rounded-full ${full ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  style={{ width: `${percentFree}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs font-medium text-cocoa/75">
                {full ? 'Fully booked' : `${available} of ${total} tents available`}
              </p>
            </div>
          )}
          <Link
            to={`/event/${event.id}`}
            className="inline-flex items-center text-sm font-semibold text-rose hover:underline"
          >
            View event →
          </Link>
        </div>
      </div>
    </Card>
  )
}

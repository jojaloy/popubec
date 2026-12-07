import { Link, useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { RatingPanel } from '../components/Rating'
import TentMap from '../components/TentMap'
import { Button, Card, Stat, StatusBadge } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { applicationBlocker } from '../lib/applications'
import { sortEvents } from '../lib/eventList'
import { formatDate, formatTimeRange } from '../lib/format'
import { ACTIVE, summarizeTents } from '../lib/tents'

const STATUS_ORDER = ['Confirmed', 'Approved', 'Pending']

export default function Event() {
  const { id } = useParams()
  const { user, role } = useAuth()
  const { events, publishedEvents, activeTenants, applications, tentsOf } = useApp()

  // Organizers may preview drafts. Everyone else only sees published events.
  const visible = role === 'Admin' ? events : publishedEvents
  const event = id ? visible.find((e) => String(e.id) === id) : visible[0]

  if (!event) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <h1 className="text-2xl">{id ? 'Event not found' : 'No upcoming events'}</h1>
        <p className="mt-2 text-sm">
          {id ? 'That event is unavailable.' : 'Check back soon for the next pop-up.'}
        </p>
        <Link to="/" className="mt-3 inline-block text-sm font-semibold text-rose hover:underline">
          Back to home
        </Link>
      </Card>
    )
  }

  const tents = tentsOf(event.id)
  const { total, reserved, available } = summarizeTents(tents)
  const participants = applications
    .filter((a) => a.eventId === event.id && ACTIVE.includes(a.status))
    .map((application) => ({
      application,
      tenant: activeTenants.find((t) => t.id === application.tenantId),
    }))
    .filter((p) => p.tenant)
    .sort(
      (a, b) =>
        STATUS_ORDER.indexOf(a.application.status) - STATUS_ORDER.indexOf(b.application.status),
    )

  // What the tent details dialog offers next to a tent, depending on who is looking.
  const linkClass =
    'inline-flex items-center justify-center rounded-xl border border-rose bg-rose px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-rose/20 transition-colors hover:bg-rose/90'
  const tentAction = (tent) => {
    if (role === 'Admin' && tent.application) {
      return (
        <Link
          to={`/admin/applications?event=${event.id}&open=${tent.application.id}`}
          className={linkClass}
        >
          View application
        </Link>
      )
    }
    if (tent.status !== 'Available' || event.status !== 'Published') return null
    const target = `/apply?event=${event.id}&tent=${tent.id}`
    if (role === 'Visitor') {
      return (
        <Link to="/login" state={{ from: target }} className={linkClass}>
          Log in to apply for tent {tent.id}
        </Link>
      )
    }
    if (role !== 'Tenant') return null
    const blocker = user.tenantId ? applicationBlocker(applications, event, user.tenantId) : null
    if (blocker) return <p className="text-xs text-cocoa/70">{blocker}</p>
    return (
      <Link to={target} className={linkClass}>
        Apply for tent {tent.id}
      </Link>
    )
  }

  return (
    <div className="space-y-6">
      {visible.length > 1 && (
        <EventSwitcher events={sortEvents(visible, 'soonest')} current={event} />
      )}

      <PageHeader
        title={event.name}
        subtitle={event.description}
        action={<ApplyAction event={event} user={user} role={role} applications={applications} />}
      />

      {event.image && (
        <img
          src={event.image}
          alt={`${event.name} banner`}
          className="h-48 w-full rounded-2xl border border-cocoa/10 object-cover shadow-sm sm:h-64"
        />
      )}

      <Card className="grid gap-4 sm:grid-cols-4">
        <Stat label="Date" value={formatDate(event.date)} />
        <Stat label="Time" value={formatTimeRange(event.startTime, event.endTime)} />
        <Stat label="Location" value={event.venue} />
        <Stat label="Status" value={<StatusBadge status={event.status} />} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cocoa/10 pb-4">
            <h2 className="text-xl">Tent map</h2>
            <div className="flex flex-wrap gap-3 text-sm">
              <div className="rounded-xl bg-paper px-3 py-1.5">
                <Stat label="Total" value={total} />
              </div>
              <div className="rounded-xl bg-paper px-3 py-1.5">
                <Stat label="Reserved" value={reserved} />
              </div>
              <div className="rounded-xl bg-paper px-3 py-1.5">
                <Stat label="Available" value={available} />
              </div>
            </div>
          </div>
          <div className="mt-4">
            <TentMap tents={tents} action={tentAction} />
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="text-xl">Tenants</h2>
            {participants.length ? (
              <ul className="mt-3 divide-y divide-cocoa/10">
                {participants.map(({ application, tenant }) => (
                  <li key={application.id} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/tenants/${tenant.id}`}
                        className="block truncate text-sm font-semibold hover:text-rose hover:underline"
                      >
                        {tenant.name}
                      </Link>
                      <p className="text-xs text-cocoa/60">
                        {tenant.category}
                        {application.tentId && ` · Tent ${application.tentId}`}
                      </p>
                    </div>
                    <StatusBadge status={application.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-cocoa/65">No tenants have applied yet.</p>
            )}
          </Card>
          <RatingPanel targetType="Event" targetId={event.id} />
        </div>
      </div>
    </div>
  )
}

/** A few events show as quick pills. Many events switch to a dropdown so the page stays tidy. */
const MAX_PILLS = 4

function EventSwitcher({ events, current }) {
  const go = useNavigate()
  return (
    <Card className="flex flex-wrap items-center gap-3 px-4 py-3">
      {events.length <= MAX_PILLS ? (
        <nav className="flex flex-wrap gap-2" aria-label="Events">
          {events.map((e) => (
            <Link
              key={e.id}
              to={`/event/${e.id}`}
              aria-current={e.id === current.id ? 'page' : undefined}
              className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                e.id === current.id
                  ? 'border-rose bg-rose text-white shadow-xs'
                  : 'border-cocoa/15 bg-paper text-cocoa/80 hover:border-cocoa/30 hover:bg-cocoa/5'
              }`}
            >
              {e.name}
            </Link>
          ))}
        </nav>
      ) : (
        <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-cocoa/65">
          Event
          <select
            value={current.id}
            onChange={(e) => go(`/event/${e.target.value}`)}
            className="max-w-64 rounded-xl border border-cocoa/20 bg-white px-3 py-1.5 text-sm font-medium text-cocoa focus:border-rose focus:outline-none"
          >
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <Link to="/events" className="ml-auto text-sm font-semibold text-rose hover:underline">
        All events →
      </Link>
    </Card>
  )
}

function ApplyAction({ event, user, role, applications }) {
  if (role === 'Admin') {
    const count = applications.filter((a) => a.eventId === event.id).length
    return (
      <div className="flex gap-2">
        <Link to={`/admin/applications?event=${event.id}`}>
          <Button>Applications ({count})</Button>
        </Link>
        <Link to="/admin/events">
          <Button variant="ghost">Manage events</Button>
        </Link>
      </div>
    )
  }
  if (role === 'Visitor') {
    return (
      <Link to="/login" state={{ from: `/apply?event=${event.id}` }}>
        <Button>Apply for a tent</Button>
      </Link>
    )
  }
  if (role !== 'Tenant') return null

  const blocker = user.tenantId ? applicationBlocker(applications, event, user.tenantId) : null
  return (
    <div className="text-right">
      {blocker ? (
        <>
          <Button disabled>Apply for a tent</Button>
          <p className="mt-1 max-w-56 text-xs">{blocker}</p>
        </>
      ) : (
        <Link to={`/apply?event=${event.id}`}>
          <Button>Apply for a tent</Button>
        </Link>
      )}
    </div>
  )
}

import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import { Button, Card, StatusBadge, Table } from '../../components/ui'
import { useApp } from '../../context/AppContext'
import { formatDate } from '../../lib/format'
import { summarizeTents } from '../../lib/tents'

function SummaryCard({ label, value, hint, to }) {
  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-wide text-cocoa/60">{label}</p>
      <p className="mt-1 font-display text-4xl font-semibold">{value}</p>
      <p className="mt-1 text-sm">{hint}</p>
      <Link to={to} className="mt-3 inline-block text-sm font-semibold text-rose hover:underline">
        Open
      </Link>
    </Card>
  )
}

export default function Dashboard() {
  const { events, tenants, applications, tentsOf, resetDemoData } = useApp()

  const published = events.filter((e) => e.status === 'Published')
  const pending = applications.filter((a) => a.status === 'Pending')
  const allocation = events.map((event) => ({
    id: event.id,
    event,
    ...summarizeTents(tentsOf(event.id)),
  }))
  const open = allocation.filter((row) => row.event.status === 'Published')
  const reserved = open.reduce((sum, row) => sum + row.reserved, 0)
  const available = open.reduce((sum, row) => sum + row.available, 0)

  const columns = [
    { key: 'event', label: 'Event', render: (r) => r.event.name },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.event.status} /> },
    { key: 'total', label: 'Total tents' },
    { key: 'reserved', label: 'Reserved' },
    { key: 'available', label: 'Available' },
  ]

  const resetDemo = () => {
    if (
      window.confirm('Reset events, applications, tenants, products and ratings to the demo data?')
    ) {
      resetDemoData()
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="A quick look at events, applications and tents." />

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Events"
          value={events.length}
          hint={`${published.length} published`}
          to="/admin/events"
        />
        <SummaryCard
          label="Applications"
          value={applications.length}
          hint={`${pending.length} waiting for review`}
          to="/admin/applications"
        />
        <SummaryCard
          label="Tents"
          value={available}
          hint={`available, ${reserved} reserved (published events)`}
          to="/admin/events"
        />
      </div>

      <section className="space-y-3">
        <h2 className="text-xl">Tent allocation by event</h2>
        <Table columns={columns} rows={allocation} empty="No events yet." />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl">Waiting for review</h2>
          <Link
            to="/admin/applications"
            className="text-sm font-semibold text-rose hover:underline"
          >
            All applications
          </Link>
        </div>
        {pending.length ? (
          <Card className="divide-y divide-cocoa/10 p-0">
            {pending.slice(0, 5).map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                <span className="flex-1 font-semibold">
                  {tenants.find((t) => t.id === a.tenantId)?.name ?? 'Unknown tenant'}
                </span>
                <span>{events.find((e) => e.id === a.eventId)?.name}</span>
                <span className="text-cocoa/60">{formatDate(a.submittedAt.slice(0, 10))}</span>
              </div>
            ))}
          </Card>
        ) : (
          <Card className="text-center text-sm">Nothing is waiting for review.</Card>
        )}
      </section>

      <div className="border-t border-cocoa/15 pt-4">
        <Button variant="ghost" onClick={resetDemo}>
          Reset demo data
        </Button>
        <p className="mt-1 text-xs">Demo only: data lives in this browser.</p>
      </div>
    </div>
  )
}

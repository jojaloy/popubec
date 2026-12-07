import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import { Button, Card, StatusBadge, Table } from '../../components/ui'
import { useApp } from '../../context/AppContext'
import { useFeedback } from '../../context/FeedbackContext'
import useBusy from '../../hooks/useBusy'
import { formatDate } from '../../lib/format'
import { summarizeTents } from '../../lib/tents'

function SummaryCard({ label, value, hint, to }) {
  return (
    <Card className="flex flex-col transition-all duration-150 hover:border-rose/25 hover:shadow-md">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-cocoa/55">{label}</p>
      <p className="mt-1.5 font-display text-4xl font-semibold text-cocoa">{value}</p>
      <p className="mt-1 text-sm text-cocoa/70">{hint}</p>
      <Link
        to={to}
        className="mt-4 inline-flex items-center text-sm font-semibold text-rose hover:underline"
      >
        Open →
      </Link>
    </Card>
  )
}

export default function Dashboard() {
  const { events, tenants, applications, tentsOf, resetDemoData } = useApp()
  const { toast, confirm } = useFeedback()
  const [busy, run] = useBusy()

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

  const resetDemo = async () => {
    const sure = await confirm({
      title: 'Reset demo data',
      message:
        'Reset events, applications, tenants, products and ratings to the demo data? Your admin account stays.',
      confirmLabel: 'Reset',
    })
    if (!sure) return
    run(async () => {
      const result = await resetDemoData()
      if (result.ok) toast.success('Demo data restored.')
      else toast.error(result.error)
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="A quick look at events, applications and tents." />

      {pending.length > 0 && (
        <Link
          to="/admin/applications?status=Pending"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-3.5 text-sm font-medium text-amber-900 transition-colors hover:bg-amber-100/80"
        >
          <span>
            {pending.length} application{pending.length === 1 ? ' needs' : 's need'} your review
          </span>
          <span className="font-semibold underline">Review now →</span>
        </Link>
      )}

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
            All applications →
          </Link>
        </div>
        {pending.length ? (
          <Card className="divide-y divide-cocoa/10 overflow-hidden p-0">
            {pending.slice(0, 5).map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center gap-3 px-5 py-3.5 text-sm transition-colors hover:bg-paper/60"
              >
                <span className="flex-1 font-semibold">
                  {tenants.find((t) => t.id === a.tenantId)?.name ?? 'Unknown tenant'}
                </span>
                <span className="text-cocoa/80">
                  {events.find((e) => e.id === a.eventId)?.name}
                </span>
                <span className="text-xs text-cocoa/55">
                  {formatDate(a.submittedAt.slice(0, 10))}
                </span>
                <Link
                  to={`/admin/applications?open=${a.id}`}
                  className="text-xs font-semibold text-rose hover:underline"
                >
                  Review →
                </Link>
              </div>
            ))}
          </Card>
        ) : (
          <Card className="py-8 text-center text-sm text-cocoa/65">
            Nothing is waiting for review.
          </Card>
        )}
      </section>

      <div className="border-t border-cocoa/10 pt-5">
        <Button variant="ghost" loading={busy} loadingText="Resetting…" onClick={resetDemo}>
          Reset demo data
        </Button>
        <p className="mt-1.5 text-xs text-cocoa/60">
          Demo only: this restores the sample data in the database.
        </p>
      </div>
    </div>
  )
}

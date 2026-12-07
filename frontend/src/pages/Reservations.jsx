import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import TenantGate from '../components/TenantGate'
import { Button, Notice, StatusBadge, Table } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useFeedback } from '../context/FeedbackContext'
import useBusy from '../hooks/useBusy'
import { formatDate } from '../lib/format'
import { HOLDING } from '../lib/tents'

export default function Reservations() {
  return <TenantGate>{(tenant) => <ReservationList tenant={tenant} />}</TenantGate>
}

function ReservationList({ tenant }) {
  const { applications, events, updateApplication } = useApp()
  const [error, setError] = useState('')
  const { toast } = useFeedback()
  const [busy, run] = useBusy()

  const rows = applications
    .filter((a) => a.tenantId === tenant.id && HOLDING.includes(a.status))
    .map((a) => ({ ...a, event: events.find((e) => e.id === a.eventId) }))

  const confirm = (id) =>
    run(async () => {
      const result = await updateApplication(id, 'Confirmed')
      setError(result.ok ? '' : result.error)
      if (result.ok) toast.success('Reservation confirmed. Your tent is secured.')
    })

  const columns = [
    { key: 'event', label: 'Event', render: (r) => r.event?.name ?? 'Event removed' },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.event?.date) },
    { key: 'tent', label: 'Tent', render: (r) => r.tentId },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'action',
      label: '',
      render: (r) =>
        r.status === 'Approved' ? (
          <Button disabled={busy} onClick={() => confirm(r.id)}>
            Confirm reservation
          </Button>
        ) : (
          <span className="text-xs text-cocoa/60">Your tent is secured</span>
        ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="My reservations"
        subtitle="Approved applications hold a tent for you. Confirm to lock it in."
        action={
          <Link to="/status">
            <Button variant="ghost">My applications</Button>
          </Link>
        }
      />
      {error && <Notice tone="error">{error}</Notice>}
      <Table
        columns={columns}
        rows={rows}
        empty="No reservations yet. A reservation appears here once the organizer approves your application."
      />
      <p className="text-sm text-cocoa/70">
        Waiting on a decision?{' '}
        <Link to="/status" className="font-semibold text-rose hover:underline">
          See my applications →
        </Link>
      </p>
    </div>
  )
}

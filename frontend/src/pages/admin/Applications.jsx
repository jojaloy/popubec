import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import {
  Button,
  Card,
  Input,
  Modal,
  Notice,
  Select,
  Stat,
  StatusBadge,
  Table,
  Textarea,
} from '../../components/ui'
import { useApp } from '../../context/AppContext'
import { useFeedback } from '../../context/FeedbackContext'
import useBusy from '../../hooks/useBusy'
import { downloadCsv, toCsv } from '../../lib/csv'
import { matches } from '../../lib/search'
import { APPLICATION_STATUSES } from '../../lib/applications'
import { formatDateTime } from '../../lib/format'

export default function Applications() {
  const { applications, events, tenants } = useApp()
  const [params] = useSearchParams()
  // Arriving from an event (?event=3) starts with that event's applications.
  const [eventFilter, setEventFilter] = useState(() => {
    const requested = params.get('event')
    return events.some((e) => String(e.id) === requested) ? requested : 'all'
  })
  const [statusFilter, setStatusFilter] = useState(() => {
    const requested = params.get('status')
    return APPLICATION_STATUSES.includes(requested) ? requested : 'all'
  })
  // ?open=7 (from a tent on the event page) opens that application straight away.
  const [openId, setOpenId] = useState(() => {
    const requested = Number(params.get('open'))
    return applications.some((a) => a.id === requested) ? requested : null
  })
  const [query, setQuery] = useState('')
  const { toast } = useFeedback()

  const tenantName = (a) => tenants.find((t) => t.id === a.tenantId)?.name ?? 'Unknown tenant'
  const eventName = (a) => events.find((e) => e.id === a.eventId)?.name ?? ''

  const rows = applications
    .filter((a) => eventFilter === 'all' || a.eventId === Number(eventFilter))
    .filter((a) => statusFilter === 'all' || a.status === statusFilter)
    .filter((a) => matches(query, tenantName(a), eventName(a), a.tentId, a.contactPerson))
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
  const selected = applications.find((a) => a.id === openId)

  const exportCsv = () => {
    const csv = toCsv(
      [
        'ID',
        'Tenant',
        'Event',
        'Status',
        'Assigned tent',
        'Preferred tent',
        'Contact person',
        'Phone',
        'Email',
        'Business summary',
        'Products offered',
        'Remarks',
        'Submitted',
        'Reviewed',
      ],
      rows.map((a) => [
        a.id,
        tenantName(a),
        eventName(a),
        a.status,
        a.tentId,
        a.preferredTentId,
        a.contactPerson,
        a.contactNumber,
        a.email,
        a.businessSummary,
        a.productsOffered,
        a.remarks,
        a.submittedAt,
        a.reviewedAt,
      ]),
    )
    downloadCsv(`popubec-applications-${new Date().toISOString().slice(0, 10)}.csv`, csv)
    toast.success(`Exported ${rows.length} application${rows.length === 1 ? '' : 's'}.`)
  }

  const columns = [
    {
      key: 'tenant',
      label: 'Tenant',
      sortValue: tenantName,
      render: (a) => <span className="font-semibold">{tenantName(a)}</span>,
    },
    { key: 'event', label: 'Event', sortValue: eventName, render: eventName },
    {
      key: 'submittedAt',
      label: 'Submitted',
      sortValue: (a) => a.submittedAt,
      render: (a) => formatDateTime(a.submittedAt),
    },
    {
      key: 'tent',
      label: 'Tent',
      sortValue: (a) => a.tentId ?? '',
      render: (a) => a.tentId ?? '—',
    },
    {
      key: 'status',
      label: 'Status',
      sortValue: (a) => a.status,
      render: (a) => <StatusBadge status={a.status} />,
    },
    {
      key: 'actions',
      label: '',
      render: (a) => (
        <div className="flex justify-end">
          <Button
            variant={a.status === 'Pending' ? 'primary' : 'ghost'}
            className="px-3 py-1.5 text-xs"
            onClick={() => setOpenId(a.id)}
          >
            {a.status === 'Pending' ? 'Review' : 'View'}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Applications"
        subtitle="Review tenant applications and keep tent allocation accurate."
        action={
          <Button variant="ghost" disabled={!rows.length} onClick={exportCsv}>
            Export CSV ({rows.length})
          </Button>
        }
      />

      <Card className="space-y-4">
        <Input
          label="Search applications"
          placeholder="Tenant, event, tent or contact person"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Event"
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
          >
            <option value="all">All events</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </Select>
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Table
        columns={columns}
        rows={rows}
        pageSize={10}
        empty="No applications match these filters."
      />

      <Modal
        wide
        open={Boolean(selected)}
        title="Application details"
        onClose={() => setOpenId(null)}
      >
        {selected && (
          <ReviewPanel
            key={selected.id}
            application={selected}
            onClose={() => setOpenId(null)}
            onDone={toast.success}
          />
        )}
      </Modal>
    </div>
  )
}

function ReviewPanel({ application, onClose, onDone }) {
  const { events, tenants, tentsOf, updateApplication } = useApp()
  const { confirm } = useFeedback()
  const [busy, run] = useBusy()
  const tenant = tenants.find((t) => t.id === application.tenantId)
  const event = events.find((e) => e.id === application.eventId)

  const free = tentsOf(application.eventId).filter((t) => t.status === 'Available')
  const preferredIsFree = free.some((t) => t.id === application.preferredTentId)
  const [tentId, setTentId] = useState(
    preferredIsFree ? application.preferredTentId : (free[0]?.id ?? ''),
  )
  const [remarks, setRemarks] = useState(application.remarks)
  const [error, setError] = useState('')

  const decide = (status, message) =>
    run(async () => {
      const result = await updateApplication(application.id, status, { tentId, remarks })
      if (!result.ok) return setError(result.error)
      onDone(message(result.application))
      onClose()
    })

  const cancel = async () => {
    const sure = await confirm({
      title: 'Cancel application',
      message: 'Cancel this application? Its tent will become available again.',
      confirmLabel: 'Cancel application',
    })
    if (sure) decide('Cancelled', () => `Cancelled the application of ${tenant?.name}.`)
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 rounded-xl bg-paper/70 p-4 sm:grid-cols-3">
        <Stat label="Tenant" value={tenant?.name} />
        <Stat label="Event" value={event?.name} />
        <Stat label="Status" value={<StatusBadge status={application.status} />} />
        <Stat label="Contact person" value={application.contactPerson} />
        <Stat label="Phone" value={application.contactNumber} />
        <Stat label="Email" value={application.email} />
        <Stat label="Submitted" value={formatDateTime(application.submittedAt)} />
        <Stat label="Tent preference" value={application.preferredTentId ?? 'None'} />
        <Stat label="Assigned tent" value={application.tentId ?? '—'} />
      </div>
      <Stat label="About the business" value={application.businessSummary} />
      <Stat label="Products or services" value={application.productsOffered} />

      {application.status === 'Pending' ? (
        <div className="space-y-4 border-t border-cocoa/10 pt-4">
          {free.length ? (
            <Select label="Assign tent" value={tentId} onChange={(e) => setTentId(e.target.value)}>
              {free.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id}
                  {t.id === application.preferredTentId ? ' (requested)' : ''}
                </option>
              ))}
            </Select>
          ) : (
            <Notice tone="error">
              No tents are available, so this application cannot be approved.
            </Notice>
          )}
          <Textarea
            label="Remarks (required when rejecting)"
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
          {error && <Notice tone="error">{error}</Notice>}
          <div className="flex gap-2">
            <Button
              disabled={!free.length || busy}
              loadingText="Saving…"
              loading={busy}
              onClick={() =>
                decide('Approved', (a) => `Approved ${tenant?.name} and reserved tent ${a.tentId}.`)
              }
            >
              Approve
            </Button>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() =>
                decide('Rejected', () => `Rejected the application of ${tenant?.name}.`)
              }
            >
              Reject
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 border-t border-cocoa/10 pt-4">
          {application.remarks && <Stat label="Remarks" value={application.remarks} />}
          {error && <Notice tone="error">{error}</Notice>}
          <div className="flex gap-2">
            {application.status === 'Approved' && (
              <Button
                loading={busy}
                onClick={() => decide('Confirmed', () => `Marked ${tenant?.name} as confirmed.`)}
              >
                Mark as confirmed
              </Button>
            )}
            {(application.status === 'Approved' || application.status === 'Confirmed') && (
              <Button variant="ghost" disabled={busy} onClick={cancel}>
                Cancel application
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

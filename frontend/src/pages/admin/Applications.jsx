import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import {
  Button,
  Modal,
  Notice,
  Select,
  Stat,
  StatusBadge,
  Table,
  Textarea,
} from '../../components/ui'
import { useApp } from '../../context/AppContext'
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
  const [statusFilter, setStatusFilter] = useState('all')
  const [openId, setOpenId] = useState(null)
  const [notice, setNotice] = useState('')

  const rows = applications
    .filter((a) => eventFilter === 'all' || a.eventId === Number(eventFilter))
    .filter((a) => statusFilter === 'all' || a.status === statusFilter)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
  const selected = applications.find((a) => a.id === openId)

  const columns = [
    {
      key: 'tenant',
      label: 'Tenant',
      render: (a) => (
        <span className="font-semibold">
          {tenants.find((t) => t.id === a.tenantId)?.name ?? 'Unknown tenant'}
        </span>
      ),
    },
    { key: 'event', label: 'Event', render: (a) => events.find((e) => e.id === a.eventId)?.name },
    { key: 'submittedAt', label: 'Submitted', render: (a) => formatDateTime(a.submittedAt) },
    { key: 'tent', label: 'Tent', render: (a) => a.tentId ?? '—' },
    { key: 'status', label: 'Status', render: (a) => <StatusBadge status={a.status} /> },
    {
      key: 'actions',
      label: '',
      render: (a) => (
        <Button variant="ghost" onClick={() => setOpenId(a.id)}>
          {a.status === 'Pending' ? 'Review' : 'View'}
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <PageHeader
        title="Applications"
        subtitle="Review tenant applications and keep tent allocation accurate."
      />
      {notice && <Notice tone="success">{notice}</Notice>}

      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Event" value={eventFilter} onChange={(e) => setEventFilter(e.target.value)}>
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

      <Table columns={columns} rows={rows} empty="No applications match these filters." />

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
            onDone={setNotice}
          />
        )}
      </Modal>
    </div>
  )
}

function ReviewPanel({ application, onClose, onDone }) {
  const { events, tenants, tentsOf, updateApplication } = useApp()
  const tenant = tenants.find((t) => t.id === application.tenantId)
  const event = events.find((e) => e.id === application.eventId)

  const free = tentsOf(application.eventId).filter((t) => t.status === 'Available')
  const preferredIsFree = free.some((t) => t.id === application.preferredTentId)
  const [tentId, setTentId] = useState(
    preferredIsFree ? application.preferredTentId : (free[0]?.id ?? ''),
  )
  const [remarks, setRemarks] = useState(application.remarks)
  const [error, setError] = useState('')

  const decide = async (status, message) => {
    const result = await updateApplication(application.id, status, { tentId, remarks })
    if (!result.ok) return setError(result.error)
    onDone(message(result.application))
    onClose()
  }

  const cancel = () => {
    if (window.confirm('Cancel this application? Its tent will become available again.')) {
      decide('Cancelled', () => `Cancelled the application of ${tenant?.name}.`)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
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
              disabled={!free.length}
              onClick={() =>
                decide('Approved', (a) => `Approved ${tenant?.name} and reserved tent ${a.tentId}.`)
              }
            >
              Approve
            </Button>
            <Button
              variant="ghost"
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
                onClick={() => decide('Confirmed', () => `Marked ${tenant?.name} as confirmed.`)}
              >
                Mark as confirmed
              </Button>
            )}
            {(application.status === 'Approved' || application.status === 'Confirmed') && (
              <Button variant="ghost" onClick={cancel}>
                Cancel application
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

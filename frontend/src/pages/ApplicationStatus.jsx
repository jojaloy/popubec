import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import StatusTimeline from '../components/StatusTimeline'
import TenantGate from '../components/TenantGate'
import { Button, Card, Notice, Stat, StatusBadge } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useFeedback } from '../context/FeedbackContext'
import useBusy from '../hooks/useBusy'
import { formatDate, formatDateTime } from '../lib/format'

export default function ApplicationStatus() {
  return <TenantGate>{(tenant) => <StatusList tenant={tenant} />}</TenantGate>
}

function StatusList({ tenant }) {
  const { applications, events, updateApplication } = useApp()
  const { state } = useLocation()
  const [error, setError] = useState('')
  const { toast, confirm } = useFeedback()
  const [busy, run] = useBusy()

  const mine = applications
    .filter((a) => a.tenantId === tenant.id)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))

  const cancel = async (application) => {
    const sure = await confirm({
      title: 'Cancel application',
      message: 'Cancel this application? You can apply again later.',
      confirmLabel: 'Cancel application',
    })
    if (!sure) return
    run(async () => {
      const result = await updateApplication(application.id, 'Cancelled')
      setError(result.ok ? '' : result.error)
      if (result.ok) toast.success('Application cancelled.')
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My applications"
        subtitle="Follow the status of each application and read the organizer's remarks."
        action={
          <Link to="/apply">
            <Button>New application</Button>
          </Link>
        }
      />

      {state?.submittedId && (
        <Notice tone="success">
          Application submitted. Its status is <strong>Pending</strong> until the organizer reviews
          it.
        </Notice>
      )}
      {error && <Notice tone="error">{error}</Notice>}

      {mine.length ? (
        <div className="space-y-4">
          {mine.map((application) => {
            const event = events.find((e) => e.id === application.eventId)
            return (
              <Card key={application.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl">{event?.name ?? 'Event removed'}</h2>
                    <p className="text-sm text-cocoa/65">{event ? formatDate(event.date) : ''}</p>
                  </div>
                  <StatusBadge status={application.status} />
                </div>

                <StatusTimeline application={application} />

                <div className="mt-4 grid gap-4 rounded-xl bg-paper/60 p-3.5 sm:grid-cols-3">
                  <Stat label="Submitted" value={formatDateTime(application.submittedAt)} />
                  <Stat label="Tent preference" value={application.preferredTentId ?? 'None'} />
                  <Stat label="Assigned tent" value={application.tentId ?? 'Not assigned yet'} />
                </div>

                {application.remarks && (
                  <div className="mt-4 rounded-xl border border-blush/40 bg-blush/15 p-3.5 text-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-cocoa/60">
                      {application.status === 'Rejected'
                        ? 'Reason from the organizer'
                        : "Organizer's note"}
                    </p>
                    <p className="mt-1 text-cocoa">{application.remarks}</p>
                  </div>
                )}

                {application.status === 'Pending' && (
                  <Button
                    variant="ghost"
                    className="mt-4"
                    disabled={busy}
                    onClick={() => cancel(application)}
                  >
                    Cancel application
                  </Button>
                )}
                {application.status === 'Approved' && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-sm text-sky-900">
                    <span>Approved! Confirm your reservation to keep your tent.</span>
                    <Link to="/reservations" className="font-semibold text-rose hover:underline">
                      Confirm reservation →
                    </Link>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="py-10 text-center text-sm text-cocoa/70">
          You have not applied for any event yet.{' '}
          <Link to="/apply" className="font-semibold text-rose hover:underline">
            Apply for a tent →
          </Link>
        </Card>
      )}
    </div>
  )
}

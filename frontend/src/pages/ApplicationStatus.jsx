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
                    <p className="text-sm text-cocoa/70">{event ? formatDate(event.date) : ''}</p>
                  </div>
                  <StatusBadge status={application.status} />
                </div>

                <StatusTimeline application={application} />

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <Stat label="Submitted" value={formatDateTime(application.submittedAt)} />
                  <Stat label="Tent preference" value={application.preferredTentId ?? 'None'} />
                  <Stat label="Assigned tent" value={application.tentId ?? 'Not assigned yet'} />
                </div>

                {application.remarks && (
                  <div className="mt-4 rounded-md bg-blush/20 p-3 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-cocoa/60">
                      {application.status === 'Rejected'
                        ? 'Reason from the organizer'
                        : "Organizer's note"}
                    </p>
                    <p className="mt-1">{application.remarks}</p>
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
                  <p className="mt-4 text-sm">
                    Approved!{' '}
                    <Link to="/reservations" className="font-semibold text-rose hover:underline">
                      Confirm your reservation
                    </Link>{' '}
                    to keep your tent.
                  </p>
                )}
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="text-center text-sm">
          You have not applied for any event yet.{' '}
          <Link to="/apply" className="font-semibold text-rose hover:underline">
            Apply for a tent
          </Link>
        </Card>
      )}
    </div>
  )
}

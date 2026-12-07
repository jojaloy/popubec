import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import {
  Avatar,
  Button,
  Card,
  ImageField,
  Input,
  Modal,
  Select,
  StatusBadge,
  Table,
  Textarea,
} from '../../components/ui'
import { useApp } from '../../context/AppContext'
import { useFeedback } from '../../context/FeedbackContext'
import useBusy from '../../hooks/useBusy'
import { filterEvents } from '../../lib/eventList'
import { EVENT_STATUSES, MAX_TENTS } from '../../lib/events'
import { formatDate } from '../../lib/format'
import { summarizeTents } from '../../lib/tents'

const TBC = 'To Be Confirmed'
const BLANK = {
  name: '',
  date: '',
  startTime: '',
  endTime: '',
  venue: '',
  description: '',
  totalTents: '20',
  status: 'Draft',
  image: '',
}

// The form edits plain strings; "To Be Confirmed" placeholders show up as empty fields.
const toDraft = (e) => ({
  name: e.name,
  date: /^\d{4}-\d{2}-\d{2}$/.test(e.date) ? e.date : '',
  startTime: e.startTime ?? '',
  endTime: e.endTime ?? '',
  venue: e.venue === TBC ? '' : e.venue,
  description: e.description ?? '',
  totalTents: String(e.totalTents),
  status: e.status,
  image: e.image ?? '',
})

export default function Events() {
  const { events, applications, tentsOf, saveEventDraft, removeEvent } = useApp()
  const [editing, setEditing] = useState(null) // null | 'new' | event id
  const [f, setF] = useState(BLANK)
  const [errors, setErrors] = useState({})
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const { toast, confirm } = useFeedback()
  const [busy, run] = useBusy()

  const set = (key) => (e) => setF({ ...f, [key]: e.target.value })
  const close = () => setEditing(null)

  const open = (event) => {
    setEditing(event ? event.id : 'new')
    setF(event ? toDraft(event) : BLANK)
    setErrors({})
  }

  const save = (e) => {
    e.preventDefault()
    return run(async () => {
      const result = await saveEventDraft(f, editing === 'new' ? null : editing)
      if (!result.ok) {
        setErrors(result.errors)
        if (!Object.keys(result.errors).length) toast.error(result.error)
        return
      }
      toast.success(`Saved "${result.event.name}".`)
      close()
    })
  }

  const publish = (event) =>
    run(async () => {
      const result = await saveEventDraft({ ...toDraft(event), status: 'Published' }, event.id)
      if (result.ok) toast.success(`"${event.name}" is now published.`)
      else toast.error(result.error)
    })

  const remove = async (event) => {
    const sure = await confirm({
      title: 'Delete event',
      message: `Delete "${event.name}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    })
    if (!sure) return
    run(async () => {
      const result = await removeEvent(event.id)
      if (result.ok) toast.success(`Deleted "${event.name}".`)
      else toast.error(result.error)
    })
  }

  const rows = filterEvents(events, { query, status: statusFilter })

  const columns = [
    {
      key: 'name',
      label: 'Event',
      sortValue: (e) => e.name,
      render: (e) => (
        <div className="flex items-center gap-3">
          <Avatar src={e.image} name={e.name} square className="h-10 w-14" />
          <Link to={`/event/${e.id}`} className="font-semibold hover:underline">
            {e.name}
          </Link>
        </div>
      ),
    },
    { key: 'date', label: 'Date', sortValue: (e) => e.date, render: (e) => formatDate(e.date) },
    { key: 'venue', label: 'Location', sortValue: (e) => e.venue },
    {
      key: 'tents',
      label: 'Tents',
      sortValue: (e) => summarizeTents(tentsOf(e.id)).available,
      render: (e) => {
        const { available, total } = summarizeTents(tentsOf(e.id))
        return `${available} of ${total} available`
      },
    },
    {
      key: 'status',
      label: 'Status',
      sortValue: (e) => e.status,
      render: (e) => <StatusBadge status={e.status} />,
    },
    {
      key: 'actions',
      label: '',
      render: (e) => (
        <div className="flex flex-wrap justify-end gap-1.5">
          <Link to={`/admin/applications?event=${e.id}`}>
            <Button variant="ghost" className="px-3 py-1.5 text-xs">
              Applications ({applications.filter((a) => a.eventId === e.id).length})
            </Button>
          </Link>
          <Button
            variant="ghost"
            className="px-3 py-1.5 text-xs"
            disabled={busy}
            onClick={() => open(e)}
          >
            Edit
          </Button>
          {e.status === 'Draft' && (
            <Button
              variant="ghost"
              className="px-3 py-1.5 text-xs"
              disabled={busy}
              onClick={() => publish(e)}
            >
              Publish
            </Button>
          )}
          <Button
            variant="ghost"
            className="px-3 py-1.5 text-xs"
            disabled={busy}
            onClick={() => remove(e)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Events"
        subtitle="Create pop-up events, set how many tents they have, and publish them."
        action={<Button onClick={() => open(null)}>New event</Button>}
      />
      <Card>
        <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
          <Input
            label="Search events"
            placeholder="Name, location or description"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            {EVENT_STATUSES.map((s) => (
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
        empty={
          query || statusFilter !== 'all'
            ? 'No events match your search.'
            : 'No events yet. Create the first one.'
        }
      />

      <Modal
        wide
        open={editing !== null}
        title={editing === 'new' ? 'New event' : 'Edit event'}
        onClose={close}
      >
        <form onSubmit={save} className="space-y-4" noValidate>
          <ImageField
            label="Event picture (optional)"
            shape="wide"
            max={1200}
            value={f.image}
            onChange={(image) => setF({ ...f, image })}
            hint="Shown on the home page and the event page. A wide photo works best."
            error={errors.image}
          />
          <Input label="Event name" value={f.name} onChange={set('name')} error={errors.name} />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Date" type="date" value={f.date} onChange={set('date')} />
            <Input label="Start time" type="time" value={f.startTime} onChange={set('startTime')} />
            <Input
              label="End time"
              type="time"
              value={f.endTime}
              onChange={set('endTime')}
              error={errors.endTime}
            />
          </div>
          <Input label="Location" placeholder={TBC} value={f.venue} onChange={set('venue')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Total tents"
              type="number"
              min="1"
              max={MAX_TENTS}
              value={f.totalTents}
              onChange={set('totalTents')}
              error={errors.totalTents}
            />
            <Select label="Status" value={f.status} onChange={set('status')}>
              {EVENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>
          <Textarea
            label="Description"
            rows={3}
            value={f.description}
            onChange={set('description')}
          />
          <p className="text-xs">
            Leave the date or location empty to show "{TBC}". Only published events are visible to
            visitors.
          </p>
          <Button type="submit" className="w-full" loading={busy}>
            Save event
          </Button>
        </form>
      </Modal>
    </div>
  )
}

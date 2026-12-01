import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import {
  Button,
  Input,
  Modal,
  Notice,
  Select,
  StatusBadge,
  Table,
  Textarea,
} from '../../components/ui'
import { useApp } from '../../context/AppContext'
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
})

export default function Events() {
  const { events, applications, tentsOf, saveEventDraft, removeEvent } = useApp()
  const [editing, setEditing] = useState(null) // null | 'new' | event id
  const [f, setF] = useState(BLANK)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(null) // { tone, text }

  const set = (key) => (e) => setF({ ...f, [key]: e.target.value })
  const close = () => setEditing(null)

  const open = (event) => {
    setEditing(event ? event.id : 'new')
    setF(event ? toDraft(event) : BLANK)
    setErrors({})
  }

  const save = async (e) => {
    e.preventDefault()
    const result = await saveEventDraft(f, editing === 'new' ? null : editing)
    if (!result.ok) {
      setErrors(result.errors)
      if (!Object.keys(result.errors).length) setNotice({ tone: 'error', text: result.error })
      return
    }
    setNotice({ tone: 'success', text: `Saved "${result.event.name}".` })
    close()
  }

  const publish = async (event) => {
    const result = await saveEventDraft({ ...toDraft(event), status: 'Published' }, event.id)
    setNotice(
      result.ok
        ? { tone: 'success', text: `"${event.name}" is now published.` }
        : { tone: 'error', text: result.error },
    )
  }

  const remove = async (event) => {
    if (!window.confirm(`Delete "${event.name}"?`)) return
    const result = await removeEvent(event.id)
    setNotice(
      result.ok
        ? { tone: 'success', text: `Deleted "${event.name}".` }
        : { tone: 'error', text: result.error },
    )
  }

  const columns = [
    {
      key: 'name',
      label: 'Event',
      render: (e) => (
        <Link to={`/event/${e.id}`} className="font-semibold hover:underline">
          {e.name}
        </Link>
      ),
    },
    { key: 'date', label: 'Date', render: (e) => formatDate(e.date) },
    { key: 'venue', label: 'Location' },
    {
      key: 'tents',
      label: 'Tents',
      render: (e) => {
        const { available, total } = summarizeTents(tentsOf(e.id))
        return `${available} of ${total} available`
      },
    },
    { key: 'status', label: 'Status', render: (e) => <StatusBadge status={e.status} /> },
    {
      key: 'actions',
      label: '',
      render: (e) => (
        <div className="flex gap-2">
          <Link to={`/admin/applications?event=${e.id}`}>
            <Button variant="ghost">
              Applications ({applications.filter((a) => a.eventId === e.id).length})
            </Button>
          </Link>
          <Button variant="ghost" onClick={() => open(e)}>
            Edit
          </Button>
          {e.status === 'Draft' && (
            <Button variant="ghost" onClick={() => publish(e)}>
              Publish
            </Button>
          )}
          <Button variant="ghost" onClick={() => remove(e)}>
            Delete
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <PageHeader
        title="Events"
        subtitle="Create pop-up events, set how many tents they have, and publish them."
        action={<Button onClick={() => open(null)}>New event</Button>}
      />
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
      <Table columns={columns} rows={events} empty="No events yet. Create the first one." />

      <Modal
        wide
        open={editing !== null}
        title={editing === 'new' ? 'New event' : 'Edit event'}
        onClose={close}
      >
        <form onSubmit={save} className="space-y-4" noValidate>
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
          <Button type="submit" className="w-full">
            Save event
          </Button>
        </form>
      </Modal>
    </div>
  )
}

import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import TentMap from '../components/TentMap'
import TenantGate from '../components/TenantGate'
import { Button, Card, Input, Notice, Select, Textarea } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import useBusy from '../hooks/useBusy'
import { applicationBlocker } from '../lib/applications'
import { formatDate } from '../lib/format'

const MAX_SUMMARY = 300
const MAX_PRODUCTS = 200

function validate(f) {
  const errors = {}
  if (!f.contactPerson.trim()) errors.contactPerson = 'Contact person is required.'
  if (!/^[\d+()\-\s]{7,20}$/.test(f.contactNumber.trim())) {
    errors.contactNumber = 'Enter a valid phone number.'
  }
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) errors.email = 'Enter a valid email.'
  if (!f.businessSummary.trim()) errors.businessSummary = 'Tell us about your business.'
  else if (f.businessSummary.length > MAX_SUMMARY) {
    errors.businessSummary = `Keep it under ${MAX_SUMMARY} characters.`
  }
  if (!f.productsOffered.trim()) errors.productsOffered = 'List what you plan to sell.'
  else if (f.productsOffered.length > MAX_PRODUCTS) {
    errors.productsOffered = `Keep it under ${MAX_PRODUCTS} characters.`
  }
  return errors
}

export default function Apply() {
  return <TenantGate>{(tenant) => <ApplicationForm key={tenant.id} tenant={tenant} />}</TenantGate>
}

function ApplicationForm({ tenant }) {
  const { user } = useAuth()
  const { publishedEvents, applications, products, tentsOf, applyForEvent } = useApp()
  const [params] = useSearchParams()
  const go = useNavigate()
  const [busy, run] = useBusy()

  const [eventId, setEventId] = useState(() => {
    const requested = Number(params.get('event'))
    const open = publishedEvents.find((e) => !applicationBlocker(applications, e, tenant.id))
    return (publishedEvents.find((e) => e.id === requested) ?? open ?? publishedEvents[0])?.id ?? ''
  })
  // ?tent=T5 comes from a free tent on the event page; ignore it unless it is really free.
  const [preferredTentId, setPreferredTentId] = useState(() => {
    const wanted = params.get('tent')
    const requested = Number(params.get('event'))
    const isOpen = publishedEvents.some((e) => e.id === requested)
    const isFree = tentsOf(requested).some((t) => t.id === wanted && t.status === 'Available')
    return isOpen && isFree ? wanted : null
  })
  const [f, setF] = useState({
    contactPerson: user.name,
    contactNumber: '',
    email: user.email,
    businessSummary: tenant.description ?? '',
    productsOffered: products
      .filter((p) => p.tenantId === tenant.id)
      .map((p) => p.name)
      .join(', '),
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')

  const event = publishedEvents.find((e) => e.id === Number(eventId))
  const blocker = applicationBlocker(applications, event, tenant.id)
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value })

  const chooseEvent = (e) => {
    setEventId(e.target.value)
    setPreferredTentId(null)
    setSubmitError('')
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = validate(f)
    setErrors(found)
    if (Object.keys(found).length) return

    const result = await run(() =>
      applyForEvent(event.id, {
        tenantId: tenant.id,
        preferredTentId,
        contactPerson: f.contactPerson.trim(),
        contactNumber: f.contactNumber.trim(),
        email: f.email.trim(),
        businessSummary: f.businessSummary.trim(),
        productsOffered: f.productsOffered.trim(),
      }),
    )
    if (!result) return
    if (!result.ok) return setSubmitError(result.error)
    go('/status', { state: { submittedId: result.application.id } })
  }

  if (!publishedEvents.length) {
    return (
      <Card className="mx-auto max-w-xl p-8 text-center">
        <h1 className="text-2xl">No events are open</h1>
        <p className="mt-2 text-sm text-cocoa/70">There are no upcoming events to apply for yet.</p>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Apply for a tent"
        subtitle={`Applying as ${tenant.name}. A pending application does not reserve a tent until the organizer approves it.`}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <form onSubmit={submit} className="space-y-4" noValidate>
            <Select label="Event" value={eventId} onChange={chooseEvent}>
              {publishedEvents.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} · {formatDate(e.date)}
                </option>
              ))}
            </Select>

            {blocker && (
              <Notice tone="error">
                {blocker}{' '}
                <Link to="/status" className="font-semibold underline">
                  View my applications
                </Link>
              </Notice>
            )}

            <Input
              label="Contact person"
              value={f.contactPerson}
              onChange={set('contactPerson')}
              error={errors.contactPerson}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Contact number"
                type="tel"
                value={f.contactNumber}
                onChange={set('contactNumber')}
                error={errors.contactNumber}
              />
              <Input
                label="Email"
                type="email"
                value={f.email}
                onChange={set('email')}
                error={errors.email}
              />
            </div>
            <Textarea
              label="About your business"
              value={f.businessSummary}
              onChange={set('businessSummary')}
              error={errors.businessSummary}
            />
            <p className="-mt-2.5 text-right text-xs text-cocoa/55">
              {f.businessSummary.length}/{MAX_SUMMARY}
            </p>
            <Textarea
              label="Products or services you will offer"
              rows={3}
              value={f.productsOffered}
              onChange={set('productsOffered')}
              error={errors.productsOffered}
            />

            {submitError && <Notice tone="error">{submitError}</Notice>}
            <Button type="submit" className="w-full" loading={busy} disabled={Boolean(blocker)}>
              Submit application
            </Button>
          </form>
        </Card>

        <Card className="self-start lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl">Tent preference (optional)</h2>
            {preferredTentId && (
              <span className="rounded-full bg-blush/30 px-2.5 py-0.5 text-xs font-semibold text-rose">
                Tent {preferredTentId}
              </span>
            )}
          </div>
          <p className="mb-4 mt-1 text-sm text-cocoa/70">
            Pick the tent you would like. The organizer may assign another one.{' '}
            {preferredTentId ? `Selected: ${preferredTentId}.` : 'None selected.'}
          </p>
          {event && (
            <TentMap
              key={event.id}
              tents={tentsOf(event.id)}
              selectedId={preferredTentId}
              onSelect={setPreferredTentId}
            />
          )}
        </Card>
      </div>
    </div>
  )
}

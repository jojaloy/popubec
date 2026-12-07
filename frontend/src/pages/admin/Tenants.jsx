import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import { Button, Card, Input, Modal, Stat, StatusBadge, Table } from '../../components/ui'
import { useApp } from '../../context/AppContext'
import { useFeedback } from '../../context/FeedbackContext'
import useBusy from '../../hooks/useBusy'
import { matches } from '../../lib/search'
import { formatDate, peso } from '../../lib/format'

const isActive = (tenant) => tenant.active !== false

export default function Tenants() {
  const { tenants, setTenantActive, applications } = useApp()
  const [openId, setOpenId] = useState(null)
  const [query, setQuery] = useState('')
  const { toast } = useFeedback()
  const [busy, run] = useBusy()
  const selected = tenants.find((t) => t.id === openId)

  const toggle = (tenant) =>
    run(async () => {
      const result = await setTenantActive(tenant.id, !isActive(tenant))
      if (result.ok) {
        toast.success(`${tenant.name} is now ${isActive(tenant) ? 'inactive' : 'active'}.`)
      } else {
        toast.error(result.error)
      }
    })

  const rows = tenants.filter((t) => matches(query, t.name, t.category, t.contact))

  const columns = [
    {
      key: 'name',
      label: 'Business',
      sortValue: (t) => t.name,
      render: (t) => <span className="font-semibold">{t.name}</span>,
    },
    { key: 'category', label: 'Category', sortValue: (t) => t.category },
    { key: 'contact', label: 'Contact', render: (t) => t.contact || 'Not provided' },
    {
      key: 'applications',
      label: 'Applications',
      sortValue: (t) => applications.filter((a) => a.tenantId === t.id).length,
      render: (t) => applications.filter((a) => a.tenantId === t.id).length,
    },
    {
      key: 'status',
      label: 'Status',
      sortValue: (t) => (isActive(t) ? 'Active' : 'Inactive'),
      render: (t) => <StatusBadge status={isActive(t) ? 'Active' : 'Inactive'} />,
    },
    {
      key: 'actions',
      label: '',
      render: (t) => (
        <div className="flex justify-end gap-1.5">
          <Button variant="ghost" className="px-3 py-1.5 text-xs" onClick={() => setOpenId(t.id)}>
            View
          </Button>
          <Button
            variant="ghost"
            className="px-3 py-1.5 text-xs"
            disabled={busy}
            onClick={() => toggle(t)}
          >
            {isActive(t) ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tenants"
        subtitle="Deactivated tenants are hidden from the public pages but keep their history."
      />
      <Card>
        <Input
          label="Search tenants"
          placeholder="Business, category or contact"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </Card>
      <Table
        columns={columns}
        rows={rows}
        pageSize={10}
        empty={query ? 'No tenants match your search.' : 'No tenants have joined yet.'}
      />
      <Modal
        wide
        open={Boolean(selected)}
        title={selected?.name ?? ''}
        onClose={() => setOpenId(null)}
      >
        {selected && <TenantDetails tenant={selected} />}
      </Modal>
    </div>
  )
}

function TenantDetails({ tenant }) {
  const { products, applications, events } = useApp()
  const items = products.filter((p) => p.tenantId === tenant.id)
  const history = applications.filter((a) => a.tenantId === tenant.id)

  return (
    <div className="space-y-4">
      <div className="grid gap-4 rounded-xl bg-paper/70 p-4 sm:grid-cols-3">
        <Stat label="Category" value={tenant.category} />
        <Stat label="Contact" value={tenant.contact || 'Not provided'} />
        <Stat
          label="Status"
          value={<StatusBadge status={isActive(tenant) ? 'Active' : 'Inactive'} />}
        />
      </div>
      <Stat label="Description" value={tenant.description || 'No description yet.'} />

      <section>
        <h3 className="text-base">Products</h3>
        {items.length ? (
          <ul className="mt-1 text-sm">
            {items.map((p) => (
              <li key={p.id} className="flex justify-between border-b border-cocoa/10 py-1">
                <span>{p.name}</span>
                <span className="font-semibold">{peso(p.price)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm">No products listed.</p>
        )}
      </section>

      <section>
        <h3 className="text-base">Applications</h3>
        {history.length ? (
          <ul className="mt-1 text-sm">
            {history.map((a) => {
              const event = events.find((e) => e.id === a.eventId)
              return (
                <li
                  key={a.id}
                  className="flex items-center justify-between border-b border-cocoa/10 py-1"
                >
                  <span>
                    {event?.name} · {formatDate(event?.date)}
                  </span>
                  <StatusBadge status={a.status} />
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="mt-1 text-sm">No applications yet.</p>
        )}
      </section>
    </div>
  )
}

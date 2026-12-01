import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import { Button, Modal, Stat, StatusBadge, Table } from '../../components/ui'
import { useApp } from '../../context/AppContext'
import { formatDate, peso } from '../../lib/format'

const isActive = (tenant) => tenant.active !== false

export default function Tenants() {
  const { tenants, setTenantActive, applications } = useApp()
  const [openId, setOpenId] = useState(null)
  const selected = tenants.find((t) => t.id === openId)

  const toggle = (tenant) => setTenantActive(tenant.id, !isActive(tenant))

  const columns = [
    {
      key: 'name',
      label: 'Business',
      render: (t) => <span className="font-semibold">{t.name}</span>,
    },
    { key: 'category', label: 'Category' },
    { key: 'contact', label: 'Contact', render: (t) => t.contact || 'Not provided' },
    {
      key: 'applications',
      label: 'Applications',
      render: (t) => applications.filter((a) => a.tenantId === t.id).length,
    },
    {
      key: 'status',
      label: 'Status',
      render: (t) => <StatusBadge status={isActive(t) ? 'Active' : 'Inactive'} />,
    },
    {
      key: 'actions',
      label: '',
      render: (t) => (
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setOpenId(t.id)}>
            View
          </Button>
          <Button variant="ghost" onClick={() => toggle(t)}>
            {isActive(t) ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <PageHeader
        title="Tenants"
        subtitle="Deactivated tenants are hidden from the public pages but keep their history."
      />
      <Table columns={columns} rows={tenants} empty="No tenants have joined yet." />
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
      <div className="grid gap-4 sm:grid-cols-3">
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

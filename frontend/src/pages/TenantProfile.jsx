import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { RatingPanel } from '../components/Rating'
import { Avatar, Card, Stat } from '../components/ui'
import { peso } from '../lib/format'
import { HOLDING } from '../lib/tents'
export default function TenantProfile() {
  const { id } = useParams(),
    { activeTenants, applications, events, products } = useApp()
  const tenant = activeTenants.find((t) => String(t.id) === id)
  if (!tenant)
    return (
      <Card className="mx-auto max-w-xl text-center">
        <h1 className="text-2xl">Tenant not found</h1>
        <p className="mt-2 text-sm">
          We could not find that tenant, or its profile is not available.
        </p>
        <Link to="/" className="mt-3 inline-block text-sm font-semibold text-rose hover:underline">
          Back to home
        </Link>
      </Card>
    )
  const items = products.filter((p) => p.tenantId === tenant.id)
  const joined = applications
    .filter((a) => a.tenantId === tenant.id && HOLDING.includes(a.status))
    .map((a) => ({ application: a, event: events.find((e) => e.id === a.eventId) }))
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link to="/tenants" className="text-sm font-semibold text-rose hover:underline">
        ← All tenants
      </Link>
      <Card>
        <div className="flex items-start gap-4">
          <Avatar src={tenant.image} name={tenant.name} square className="h-16 w-16 text-2xl" />
          <div className="min-w-0">
            <h1 className="text-3xl">{tenant.name}</h1>
            <p className="text-xs font-semibold uppercase tracking-wide text-rose">
              {tenant.category}
            </p>
          </div>
        </div>
        <p className="mt-4">
          {tenant.description || 'This tenant has not added a description yet.'}
        </p>
        <div className="mt-5 grid gap-4 border-t border-cocoa/10 pt-4 sm:grid-cols-2">
          <Stat label="Contact" value={tenant.contact || 'Not provided'} />
          <Stat
            label="Joining"
            value={
              joined.length
                ? joined
                    .map(({ event, application }) => `${event?.name} (tent ${application.tentId})`)
                    .join(', ')
                : 'No events yet'
            }
          />
        </div>
      </Card>
      <RatingPanel targetType="Tenant" targetId={tenant.id} />
      <section>
        <h2 className="mb-3 text-xl">Products</h2>
        {items.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((p) => (
              <Card key={p.id}>
                {p.image && (
                  <img
                    src={p.image}
                    alt={p.name}
                    className="mb-3 h-40 w-full rounded-md object-cover"
                  />
                )}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base">{p.name}</h3>
                  <span className="shrink-0 font-semibold text-rose">{peso(p.price)}</span>
                </div>
                {p.description && <p className="mt-1 text-sm">{p.description}</p>}
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center text-sm">No products listed yet.</Card>
        )}
      </section>
    </div>
  )
}

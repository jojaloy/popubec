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
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/tenants"
        className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-rose shadow-2xs ring-1 ring-cocoa/10 transition-colors hover:bg-paper"
      >
        ← All tenants
      </Link>
      <Card>
        <div className="flex items-start gap-4">
          <Avatar src={tenant.image} name={tenant.name} square className="h-16 w-16 text-2xl" />
          <div className="min-w-0">
            <h1 className="text-3xl">{tenant.name}</h1>
            <span className="mt-1 inline-block rounded-full bg-blush/25 px-3 py-0.5 text-xs font-semibold text-rose">
              {tenant.category}
            </span>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-cocoa/80">
          {tenant.description || 'This tenant has not added a description yet.'}
        </p>
        <div className="mt-5 grid gap-4 rounded-xl bg-paper/70 p-4 sm:grid-cols-2">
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
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((p) => (
              <Card key={p.id} className="overflow-hidden p-0">
                {p.image && <img src={p.image} alt={p.name} className="h-44 w-full object-cover" />}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base">{p.name}</h3>
                    <span className="shrink-0 rounded-full bg-blush/25 px-2.5 py-0.5 text-xs font-semibold text-rose">
                      {peso(p.price)}
                    </span>
                  </div>
                  {p.description && <p className="mt-1.5 text-sm text-cocoa/75">{p.description}</p>}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="py-8 text-center text-sm text-cocoa/65">No products listed yet.</Card>
        )}
      </section>
    </div>
  )
}

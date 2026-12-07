import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { Stars } from '../components/Rating'
import { Avatar, Button, Card, Input, Select } from '../components/ui'
import { useApp } from '../context/AppContext'
import { TENANT_SORTS, filterTenants, sortTenants } from '../lib/tenantSearch'

const PAGE_SIZE = 12

/** Search every tenant by name, category, description, contact or product. */
export default function Tenants() {
  const { activeTenants: tenants, products, summaryOf } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('name')
  const [limit, setLimit] = useState(PAGE_SIZE)

  const ratingOf = (t) => summaryOf('Tenant', t.id)
  const results = sortTenants(filterTenants(tenants, products, { query, category }), sort, ratingOf)
  const shown = results.slice(0, limit)

  // One chip per category that actually exists, with how many tenants it holds.
  const categories = [...new Set(tenants.map((t) => t.category).filter(Boolean))].sort()
  const chips = [
    { value: 'all', label: 'All', count: tenants.length },
    ...categories.map((c) => ({
      value: c,
      label: c,
      count: tenants.filter((t) => t.category === c).length,
    })),
  ]

  // Any change to the search, chips or sort starts again from the first page of results.
  const change = (setter) => (value) => {
    setter(value)
    setLimit(PAGE_SIZE)
  }
  const clear = () => {
    setQuery('')
    setCategory('all')
    setLimit(PAGE_SIZE)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenants"
        subtitle="Find the small businesses joining our pop-ups. Search by name, category or product."
      />

      <Card className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
          <Input
            label="Search tenants"
            type="search"
            placeholder="Name, category, product or contact"
            value={query}
            onChange={(e) => change(setQuery)(e.target.value)}
          />
          <Select label="Sort by" value={sort} onChange={(e) => change(setSort)(e.target.value)}>
            {TENANT_SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>

        {chips.length > 2 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {chips.map((chip) => (
              <button
                key={chip.value}
                type="button"
                aria-pressed={category === chip.value}
                onClick={() => change(setCategory)(chip.value)}
                className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                  category === chip.value
                    ? 'border-rose bg-rose text-white shadow-xs'
                    : 'border-cocoa/15 bg-paper text-cocoa/80 hover:border-cocoa/30 hover:bg-cocoa/5'
                }`}
              >
                {chip.label} ({chip.count})
              </button>
            ))}
          </div>
        )}
      </Card>

      {results.length ? (
        <>
          <p className="text-xs font-medium text-cocoa/60" aria-live="polite">
            Showing {shown.length} of {results.length} tenant{results.length === 1 ? '' : 's'}
          </p>
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((tenant) => (
              <li key={tenant.id} className="flex">
                <TenantCard
                  tenant={tenant}
                  rating={ratingOf(tenant)}
                  productCount={products.filter((p) => p.tenantId === tenant.id).length}
                />
              </li>
            ))}
          </ul>
          {shown.length < results.length && (
            <div className="pt-2 text-center">
              <Button variant="ghost" onClick={() => setLimit(limit + PAGE_SIZE)}>
                Show more ({results.length - shown.length} left)
              </Button>
            </div>
          )}
        </>
      ) : (
        <Card className="py-10 text-center text-sm text-cocoa/70">
          {tenants.length ? (
            <>
              No tenants match your search.{' '}
              <button
                type="button"
                onClick={clear}
                className="cursor-pointer font-semibold text-rose hover:underline"
              >
                Clear filters
              </button>
            </>
          ) : (
            'No tenants yet. Check back soon.'
          )}
        </Card>
      )}
    </div>
  )
}

function TenantCard({ tenant, rating, productCount }) {
  return (
    <Card className="flex w-full flex-col transition-all duration-150 hover:border-rose/30 hover:shadow-md">
      <div className="flex items-start gap-3.5">
        <Avatar src={tenant.image} name={tenant.name} square className="h-12 w-12 text-lg" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg leading-snug">
            <Link to={`/tenants/${tenant.id}`} className="hover:text-rose hover:underline">
              {tenant.name}
            </Link>
          </h2>
          <span className="mt-1 inline-block rounded-full bg-blush/25 px-2.5 py-0.5 text-[11px] font-semibold text-rose">
            {tenant.category}
          </span>
        </div>
      </div>
      {tenant.description && (
        <p className="mt-3 line-clamp-2 text-sm text-cocoa/75">{tenant.description}</p>
      )}
      <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-sm">
        <div className="flex items-center gap-2">
          {rating.count > 0 ? (
            <>
              <Stars value={rating.average} />
              <span className="text-xs font-medium text-cocoa/70">
                {rating.average.toFixed(1)} ({rating.count})
              </span>
            </>
          ) : (
            <span className="text-xs text-cocoa/55">No ratings yet</span>
          )}
        </div>
        <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs font-medium text-cocoa/70">
          {productCount} product{productCount === 1 ? '' : 's'}
        </span>
      </div>
      <Link
        to={`/tenants/${tenant.id}`}
        className="mt-3.5 border-t border-cocoa/10 pt-3 text-sm font-semibold text-rose hover:underline"
      >
        View profile →
      </Link>
    </Card>
  )
}

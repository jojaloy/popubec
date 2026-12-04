import { matches } from './search.js'

const byName = (a, b) => a.name.localeCompare(b.name)

export const TENANT_SORTS = [
  { value: 'name', label: 'A to Z' },
  { value: 'name-desc', label: 'Z to A' },
  { value: 'rating', label: 'Top rated' },
]

/**
 * Tenants matching the search text and the category chip ('all' keeps every category).
 * The text is checked against the business name, category, description, contact and the names
 * of the products the tenant sells, so "denim" finds a thrift shop that lists a denim jacket.
 */
export function filterTenants(tenants, products, { query = '', category = 'all' } = {}) {
  return tenants.filter((t) => {
    if (category !== 'all' && t.category !== category) return false
    const productNames = products.filter((p) => p.tenantId === t.id).map((p) => p.name)
    return matches(query, t.name, t.category, t.description, t.contact, ...productNames)
  })
}

/** A sorted copy. `ratingOf(tenant)` gives { average, count }, used by the 'rating' sort. */
export function sortTenants(tenants, mode, ratingOf = () => ({ average: 0, count: 0 })) {
  const list = [...tenants]
  switch (mode) {
    case 'name-desc':
      return list.sort((a, b) => byName(b, a))
    case 'rating':
      return list.sort((a, b) => {
        const [x, y] = [ratingOf(a), ratingOf(b)]
        return y.average - x.average || y.count - x.count || byName(a, b)
      })
    default:
      return list.sort(byName)
  }
}

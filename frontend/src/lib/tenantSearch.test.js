import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { filterTenants, sortTenants } from './tenantSearch.js'

const tenants = [
  {
    id: 1,
    name: 'Second Spin Vintage',
    category: 'Thrift clothing',
    description: 'Pre-loved tees.',
  },
  {
    id: 2,
    name: 'Kalamay Corner',
    category: 'Food',
    description: 'Local sweets.',
    contact: '0917 555 0101',
  },
  { id: 3, name: 'Tinta Prints', category: 'Crafts', description: 'Stickers and totes.' },
]
const products = [
  { id: 'p1', tenantId: 1, name: 'Vintage denim jacket' },
  { id: 'p2', tenantId: 2, name: 'Puto maya set' },
]
const ids = (list) => list.map((t) => t.id)

describe('filterTenants', () => {
  it('keeps everything with no query and the "all" category', () => {
    assert.deepEqual(ids(filterTenants(tenants, products)), [1, 2, 3])
  })

  it('searches name, category, description and contact, ignoring case', () => {
    assert.deepEqual(ids(filterTenants(tenants, products, { query: 'KALAMAY' })), [2])
    assert.deepEqual(ids(filterTenants(tenants, products, { query: 'food' })), [2])
    assert.deepEqual(ids(filterTenants(tenants, products, { query: 'stickers' })), [3])
    assert.deepEqual(ids(filterTenants(tenants, products, { query: '555 0101' })), [2])
  })

  it('also finds a tenant by the name of one of its products', () => {
    assert.deepEqual(ids(filterTenants(tenants, products, { query: 'denim' })), [1])
    assert.deepEqual(ids(filterTenants(tenants, products, { query: 'puto' })), [2])
  })

  it('combines the category chip with the search text', () => {
    assert.deepEqual(ids(filterTenants(tenants, products, { category: 'Crafts' })), [3])
    assert.deepEqual(
      ids(filterTenants(tenants, products, { category: 'Food', query: 'prints' })),
      [],
    )
  })

  it('returns nothing when no tenant matches', () => {
    assert.deepEqual(filterTenants(tenants, products, { query: 'zzz' }), [])
  })
})

describe('sortTenants', () => {
  it('sorts by name, A to Z and Z to A, without changing the input', () => {
    assert.deepEqual(ids(sortTenants(tenants, 'name')), [2, 1, 3])
    assert.deepEqual(ids(sortTenants(tenants, 'name-desc')), [3, 1, 2])
    assert.deepEqual(ids(tenants), [1, 2, 3])
  })

  it('puts the best rated first, then the one with more ratings, then by name', () => {
    const rating = {
      1: { average: 4, count: 2 },
      2: { average: 4.5, count: 1 },
      3: { average: 4, count: 5 },
    }
    assert.deepEqual(ids(sortTenants(tenants, 'rating', (t) => rating[t.id])), [2, 3, 1])
  })
})

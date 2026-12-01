import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildTents, minimumTotalTents, summarizeTents } from './tents.js'

const event = { id: 1, totalTents: 5 }
const apps = [
  { id: 1, eventId: 1, tenantId: 1, tentId: 'T1', status: 'Approved' },
  { id: 2, eventId: 1, tenantId: 2, tentId: 'T3', status: 'Confirmed' },
  { id: 3, eventId: 1, tenantId: 3, tentId: null, status: 'Pending' },
  { id: 4, eventId: 1, tenantId: 4, tentId: 'T2', status: 'Rejected' },
  { id: 5, eventId: 2, tenantId: 1, tentId: 'T4', status: 'Approved' },
]

describe('tent availability', () => {
  it('reserves only tents held by approved or confirmed applications of that event', () => {
    const tents = buildTents(event, apps)
    assert.deepEqual(
      tents.map((t) => t.status),
      ['Reserved', 'Available', 'Reserved', 'Available', 'Available'],
    )
  })

  it('computes total, reserved and available counts', () => {
    assert.deepEqual(summarizeTents(buildTents(event, apps)), {
      total: 5,
      reserved: 2,
      available: 3,
    })
  })

  it('returns no tents when there is no event', () => {
    assert.deepEqual(buildTents(undefined, apps), [])
  })

  it('finds the smallest total that still keeps every held tent', () => {
    assert.equal(minimumTotalTents(1, apps), 3)
    assert.equal(minimumTotalTents(9, apps), 0)
  })
})

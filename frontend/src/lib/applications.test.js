import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { TRANSITIONS, applicationBlocker } from './applications.js'

const published = { id: 1, status: 'Published', totalTents: 2 }
const base = { eventId: 1, tentId: null }

describe('applicationBlocker', () => {
  it('lets a tenant apply to a published event with free tents', () => {
    assert.equal(applicationBlocker([], published, 7), null)
  })

  it('rejects unpublished or missing events', () => {
    assert.match(applicationBlocker([], { ...published, status: 'Draft' }, 7), /not accepting/)
    assert.match(applicationBlocker([], undefined, 7), /not accepting/)
  })

  it('rejects a duplicate active application but allows re-applying after a rejection', () => {
    const pending = [{ ...base, id: 1, tenantId: 7, status: 'Pending' }]
    assert.match(applicationBlocker(pending, published, 7), /already have/)
    const rejected = [{ ...base, id: 1, tenantId: 7, status: 'Rejected' }]
    assert.equal(applicationBlocker(rejected, published, 7), null)
  })

  it('rejects when every tent is reserved', () => {
    const full = [
      { ...base, id: 1, tenantId: 1, tentId: 'T1', status: 'Approved' },
      { ...base, id: 2, tenantId: 2, tentId: 'T2', status: 'Confirmed' },
    ]
    assert.match(applicationBlocker(full, published, 7), /full/)
  })
})

describe('TRANSITIONS', () => {
  it('moves Pending to Approved to Confirmed, with Rejected and Cancelled as dead ends', () => {
    assert.ok(TRANSITIONS.Pending.includes('Approved'))
    assert.ok(TRANSITIONS.Approved.includes('Confirmed'))
    assert.deepEqual(TRANSITIONS.Rejected, [])
    assert.deepEqual(TRANSITIONS.Cancelled, [])
  })
})

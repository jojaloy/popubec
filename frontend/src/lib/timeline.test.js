import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { timelineSteps } from './timeline.js'

const base = { submittedAt: '2027-01-01T00:00:00Z', reviewedAt: null }
const states = (status, reviewedAt = null) =>
  timelineSteps({ ...base, status, reviewedAt }).map((s) => `${s.label}:${s.state}`)

describe('timelineSteps', () => {
  it('waits for review while Pending', () => {
    assert.deepEqual(states('Pending'), [
      'Submitted:done',
      'Under review:current',
      'Confirmed:todo',
    ])
  })

  it('asks the tenant to confirm once Approved', () => {
    assert.deepEqual(states('Approved', '2027-01-02T00:00:00Z'), [
      'Submitted:done',
      'Approved:done',
      'Confirmed:current',
    ])
  })

  it('is finished when Confirmed', () => {
    assert.deepEqual(states('Confirmed', '2027-01-02T00:00:00Z'), [
      'Submitted:done',
      'Approved:done',
      'Confirmed:done',
    ])
  })

  it('ends at Rejected', () => {
    assert.deepEqual(states('Rejected', '2027-01-02T00:00:00Z'), ['Submitted:done', 'Rejected:bad'])
  })

  it('shows Approved before Cancelled only when it was approved first', () => {
    assert.deepEqual(states('Cancelled'), ['Submitted:done', 'Cancelled:bad'])
    assert.deepEqual(states('Cancelled', '2027-01-02T00:00:00Z'), [
      'Submitted:done',
      'Approved:done',
      'Cancelled:bad',
    ])
  })
})

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { validateEvent } from './events.js'

const draft = {
  name: 'Vol. 3',
  startTime: '10:00',
  endTime: '18:00',
  totalTents: '12',
}

describe('validateEvent', () => {
  it('accepts a complete draft', () => {
    assert.deepEqual(validateEvent(draft, []), {})
  })

  it('validates name, tent count and time order', () => {
    const errors = validateEvent({ ...draft, name: ' ', totalTents: '0', endTime: '09:00' }, [])
    assert.deepEqual(Object.keys(errors).sort(), ['endTime', 'name', 'totalTents'])
  })

  it('does not allow shrinking below a reserved tent', () => {
    const apps = [{ id: 1, eventId: 1, tentId: 'T8', status: 'Approved' }]
    assert.ok(validateEvent({ ...draft, totalTents: '5' }, apps, 1).totalTents)
    assert.deepEqual(validateEvent({ ...draft, totalTents: '8' }, apps, 1), {})
  })
})

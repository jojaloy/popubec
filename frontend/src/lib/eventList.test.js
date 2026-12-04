import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { filterEvents, sortEvents } from './eventList.js'

const events = [
  { id: 1, name: 'Vol. 2', date: '2027-03-10', venue: 'Ayala Center', status: 'Published' },
  { id: 2, name: 'Vol. 1', date: '2027-01-10', venue: 'SM Seaside', status: 'Completed' },
  {
    id: 3,
    name: 'Night Market',
    date: 'To Be Confirmed',
    venue: 'To Be Confirmed',
    status: 'Published',
  },
  { id: 4, name: 'Vol. 3', date: '2027-02-05', venue: 'IT Park', status: 'Cancelled' },
]
const ids = (list) => list.map((e) => e.id)

describe('filterEvents', () => {
  it('filters by status and keeps everything for "all"', () => {
    assert.deepEqual(ids(filterEvents(events, { status: 'Published' })), [1, 3])
    assert.equal(filterEvents(events, { status: 'all' }).length, 4)
  })

  it('searches name and venue', () => {
    assert.deepEqual(ids(filterEvents(events, { query: 'seaside' })), [2])
    assert.deepEqual(ids(filterEvents(events, { query: 'vol', status: 'Published' })), [1])
  })
})

describe('sortEvents', () => {
  it('puts the soonest date first and undated events last', () => {
    assert.deepEqual(ids(sortEvents(events, 'soonest')), [2, 4, 1, 3])
  })

  it('puts the latest date first and still keeps undated events last', () => {
    assert.deepEqual(ids(sortEvents(events, 'latest')), [1, 4, 2, 3])
  })

  it('sorts A to Z', () => {
    assert.deepEqual(ids(sortEvents(events, 'name')), [3, 2, 1, 4])
  })

  it('sorts by most free tents, then name', () => {
    const free = { 1: 5, 2: 0, 3: 5, 4: 9 }
    assert.deepEqual(ids(sortEvents(events, 'tents', (e) => free[e.id])), [4, 3, 1, 2])
  })

  it('does not change the original list', () => {
    const copy = [...events]
    sortEvents(events, 'name')
    assert.deepEqual(events, copy)
  })
})

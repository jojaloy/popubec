import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ratingSummary, userRating } from './ratings.js'

const ratings = [
  { userId: 1, targetType: 'Event', targetId: 1, score: 4 },
  { userId: 2, targetType: 'Event', targetId: 1, score: 3 },
]

describe('ratings', () => {
  it('averages the ratings of one event or tenant', () => {
    assert.deepEqual(ratingSummary(ratings, 'Event', 1), { average: 3.5, count: 2 })
    assert.deepEqual(ratingSummary(ratings, 'Tenant', 1), { average: 0, count: 0 })
  })

  it('finds what one user gave, or 0 when they have not rated', () => {
    assert.equal(userRating(ratings, 1, 'Event', 1), 4)
    assert.equal(userRating(ratings, 3, 'Event', 1), 0)
  })
})

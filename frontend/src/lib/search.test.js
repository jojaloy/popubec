import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { compareValues } from './sort.js'
import { matches } from './search.js'

describe('matches', () => {
  it('matches any field, ignoring case and spaces around the query', () => {
    assert.equal(matches('  VINTAGE ', 'Second Spin Vintage', 'Thrift'), true)
    assert.equal(matches('food', 'Second Spin Vintage', 'Thrift'), false)
  })

  it('matches everything when the query is empty', () => {
    assert.equal(matches('', 'x'), true)
    assert.equal(matches('   ', null), true)
  })
})

describe('compareValues', () => {
  it('compares numbers numerically and text naturally', () => {
    assert.ok(compareValues(2, 10) < 0)
    assert.ok(compareValues('T2', 'T10') < 0)
    assert.ok(compareValues(null, 'a') < 0)
  })
})

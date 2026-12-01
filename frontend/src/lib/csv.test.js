import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { toCsv } from './csv.js'

describe('toCsv', () => {
  it('joins rows with commas and CRLF', () => {
    assert.equal(toCsv(['a', 'b'], [[1, 'x']]), 'a,b\r\n1,x')
  })

  it('quotes commas, quotes and line breaks', () => {
    assert.equal(
      toCsv(['t'], [['a,b'], ['say "hi"'], ['one\ntwo']]),
      't\r\n"a,b"\r\n"say ""hi"""\r\n"one\ntwo"',
    )
  })

  it('writes empty cells for null and undefined', () => {
    assert.equal(toCsv(['a', 'b'], [[null, undefined]]), 'a,b\r\n,')
  })

  it('defuses spreadsheet formulas but keeps phone numbers', () => {
    assert.equal(
      toCsv(['t'], [['=SUM(A1)'], ['@cmd'], ['+1+1'], ['+63 917 123 4567']]),
      "t\r\n'=SUM(A1)\r\n'@cmd\r\n'+1+1\r\n+63 917 123 4567",
    )
  })
})

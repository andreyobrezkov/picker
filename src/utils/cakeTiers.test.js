// Run: node --test src/utils/cakeTiers.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { tiersFor } from './cakeTiers.js'

test('tiers hold every slice, never an empty tier, widest at the base', () => {
  assert.deepEqual(tiersFor(0), [])
  for (let count = 1; count <= 200; count++) {
    const sizes = tiersFor(count)
    assert.equal(sizes.reduce((a, b) => a + b, 0), count)
    assert.ok(sizes.every(size => size > 0), `empty tier for ${count}`)
    assert.deepEqual(sizes, [...sizes].sort((a, b) => a - b))
  }
})

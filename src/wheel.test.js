import { test } from 'node:test'
import assert from 'node:assert/strict'
import { finishSelection, landingRotation, REVEAL_MS, SPIN_MS } from './wheel.js'

test('every selected segment stops centered under the top pointer', () => {
  for (const count of [1, 2, 8, 17, 40]) {
    for (let index = 0; index < count; index++) {
      for (const current of [0, 172.5, 2340]) {
        const rotation = landingRotation(current, index, count)
        assert.ok(rotation >= current + 1800)
        const angle = (rotation + (index + 0.5) * 360 / count) % 360
        assert.ok(Math.min(angle, 360 - angle) < 0.000001)
      }
    }
  }
})

test('selection stays for ten seconds after landing and then moves exactly once', () => {
  const topic = { id: 'a', name: 'Science' }
  const other = { id: 'b', name: 'History' }
  const start = 1000
  const wheel = {
    slots: [topic, other], used: [], rotation: 2000,
    selection: { id: 'a', landsAt: start + SPIN_MS, removeAt: start + SPIN_MS + REVEAL_MS },
  }
  assert.equal(finishSelection(wheel, wheel.selection.removeAt - 1), wheel)
  const finished = finishSelection(wheel, wheel.selection.removeAt)
  assert.deepEqual(finished.slots, [other])
  assert.deepEqual(finished.used, [topic])
  assert.equal(finished.selection, null)
  assert.equal(finishSelection(finished, 999999), finished)
  assert.equal(wheel.slots.length, 2)
})

test('an overdue saved spin completes after a reload, including the final topic', () => {
  const saved = JSON.parse(JSON.stringify({
    slots: [{ id: 'last', name: 'Music' }], used: [{ id: 'first', name: 'Art' }],
    selection: { id: 'last', landsAt: 100, removeAt: 10100 }, rotation: 1980,
  }))
  const wheel = finishSelection(saved, 20000)
  assert.deepEqual(wheel.slots, [])
  assert.deepEqual(wheel.used.map((topic) => topic.name), ['Art', 'Music'])
})

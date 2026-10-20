import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createStoredStore } from './storedStore.js'

function fixture(raw = null) {
  let saved = raw
  let writes = 0
  const listeners = new Set()
  const localStorage = {
    getItem: () => saved,
    setItem: (_key, value) => { saved = value; writes++ },
  }
  const environment = {
    localStorage,
    addEventListener: (_type, listener) => listeners.add(listener),
    removeEventListener: (_type, listener) => listeners.delete(listener),
  }
  const store = createStoredStore({
    key: 'game',
    createDefault: () => ({ count: 0, title: 'Trivia' }),
    normalize: (value) => {
      if (!value || typeof value.count !== 'number') throw new Error('Invalid game')
      return value
    },
    getWindow: () => environment,
  })
  return {
    store,
    get writes() { return writes },
    get saved() { return saved },
    get listenerCount() { return listeners.size },
    external(value, key = 'game') {
      saved = value
      listeners.forEach((listener) => listener({ key, storageArea: localStorage }))
    },
    saveWithoutEvent(value) { saved = value },
  }
}

test('loading saved data and receiving another tab update never writes back', () => {
  const state = fixture(JSON.stringify({ count: 2, title: 'Saved' }))
  assert.equal(state.store.getSnapshot().count, 2)
  let updates = 0
  const unsubscribe = state.store.subscribe(() => updates++)
  state.external(JSON.stringify({ count: 3, title: 'Other tab' }))
  assert.equal(state.store.getSnapshot().count, 3)
  assert.ok(updates > 0)
  assert.equal(state.writes, 0)
  unsubscribe()
  assert.equal(state.listenerCount, 0)
})

test('edits use the newest saved state even before its storage event arrives', () => {
  const state = fixture()
  state.store.getSnapshot()
  state.saveWithoutEvent(JSON.stringify({ count: 4, title: 'Renamed elsewhere' }))
  state.store.set((previous) => ({ ...previous, count: previous.count + 1 }))
  assert.deepEqual(state.store.getSnapshot(), { count: 5, title: 'Renamed elsewhere' })
  assert.deepEqual(JSON.parse(state.saved), state.store.getSnapshot())
  assert.equal(state.writes, 1)
})

test('unchanged timer ticks neither write nor notify subscribers', () => {
  const state = fixture(JSON.stringify({ count: 1, title: 'Trivia' }))
  let notifications = 0
  const unsubscribe = state.store.subscribe(() => notifications++)
  const initialNotifications = notifications
  const snapshot = state.store.getSnapshot()
  state.store.set((previous) => previous)
  state.store.set((previous) => ({ ...previous }))
  assert.equal(state.writes, 0)
  assert.equal(notifications, initialNotifications)
  assert.equal(state.store.getSnapshot(), snapshot)
  unsubscribe()
})

test('bad saved data falls back safely and incoming corruption keeps the last valid state', () => {
  const state = fixture('invalid json')
  assert.equal(state.store.getSnapshot().count, 0)
  const unsubscribe = state.store.subscribe(() => {})
  state.external(JSON.stringify({ count: 7, title: 'Valid' }))
  state.external('{bad json')
  assert.equal(state.store.getSnapshot().count, 7)
  state.external(JSON.stringify({ broken: true }))
  assert.equal(state.store.getSnapshot().count, 7)
  assert.equal(state.writes, 0)
  unsubscribe()
})

test('clearing storage resets the local view without recreating deleted data', () => {
  const state = fixture(JSON.stringify({ count: 5, title: 'Old' }))
  const unsubscribe = state.store.subscribe(() => {})
  state.external(null, null)
  assert.equal(state.store.getSnapshot().count, 0)
  assert.equal(state.writes, 0)
  unsubscribe()
})

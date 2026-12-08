// A store shared by subscribers in this tab. Storage events update the snapshot
// without writing it back, so receiving tabs cannot echo stale data to one another.
export function createStoredStore({ key, createDefault, normalize, getWindow = () => window }) {
  let snapshot
  let serialized
  const listeners = new Set()

  function read() {
    try {
      const raw = getWindow().localStorage.getItem(key)
      if (snapshot !== undefined && raw === serialized) return
      const next = raw === null ? createDefault() : normalize(JSON.parse(raw))
      serialized = raw
      snapshot = next
    } catch {
      snapshot ??= createDefault()
    }
  }

  function getSnapshot() {
    if (snapshot === undefined) read()
    return snapshot
  }

  function notify() {
    listeners.forEach((listener) => listener())
  }

  function onStorage(event) {
    if (event.key !== key && event.key !== null) return
    if (event.storageArea && event.storageArea !== getWindow().localStorage) return
    read()
    notify()
  }

  function subscribe(listener) {
    listeners.add(listener)
    if (listeners.size === 1) getWindow().addEventListener('storage', onStorage)
    // Catch changes between initial render and subscribing.
    read()
    listener()
    return () => {
      listeners.delete(listener)
      if (!listeners.size) getWindow().removeEventListener('storage', onStorage)
    }
  }

  function set(update) {
    // Base edits on the newest saved state, including edits from another tab.
    read()
    const next = typeof update === 'function' ? update(snapshot) : update
    if (Object.is(next, snapshot)) return
    const raw = JSON.stringify(next)
    if (raw === serialized) return
    getWindow().localStorage.setItem(key, raw)
    serialized = raw
    snapshot = next
    notify()
  }

  return { getSnapshot, subscribe, set }
}

import { useEffect, useState, useSyncExternalStore } from 'react'
import { createStoredStore } from '../lib/storedStore'
import { createWheel, finishSelection } from '../features/wheel/wheel'

const wheelStore = createStoredStore({
  key: 'trivia-topic-wheel-v1',
  createDefault: createWheel,
  normalize: (saved) => {
    if (!saved || !Array.isArray(saved.slots) || !Array.isArray(saved.used)) {
      throw new Error('Invalid saved wheel')
    }
    return finishSelection(saved, Date.now())
  },
})

export function useStoredWheel() {
  const wheel = useSyncExternalStore(wheelStore.subscribe, wheelStore.getSnapshot)
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    if (!wheel.selection) return
    const timer = window.setInterval(() => {
      const time = Date.now()
      setNow(time)
      wheelStore.set((previous) => finishSelection(previous, time))
    }, 100)
    return () => window.clearInterval(timer)
  }, [wheel.selection])

  const busy = Boolean(wheel.selection)
  return {
    wheel,
    setWheel: wheelStore.set,
    now,
    setNow,
    busy,
    spinning: busy && now < wheel.selection.landsAt,
    selected: wheel.slots.find((slot) => slot.id === wheel.selection?.id),
    ready: wheel.slots.length > 0 && wheel.slots.every((slot) => slot.name.trim()),
  }
}

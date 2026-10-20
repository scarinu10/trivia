export const SPIN_MS = 4000
export const REVEAL_MS = 10000

export const emptySlot = () => ({ id: crypto.randomUUID(), name: '' })

export function createWheel() {
  return { slots: Array.from({ length: 8 }, emptySlot), used: [], selection: null, rotation: 0 }
}

export function landingRotation(current, index, count) {
  const target = (360 - (index + 0.5) * 360 / count) % 360
  return current + 360 * 5 + (target - current % 360 + 360) % 360
}

export function finishSelection(wheel, now) {
  if (!wheel.selection || now < wheel.selection.removeAt) return wheel
  const topic = wheel.slots.find((slot) => slot.id === wheel.selection.id)
  return {
    ...wheel,
    slots: wheel.slots.filter((slot) => slot.id !== wheel.selection.id),
    used: topic ? [...wheel.used, topic] : wheel.used,
    selection: null,
    rotation: 0,
  }
}

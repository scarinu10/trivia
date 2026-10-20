import { useEffect, useState } from 'react'
import { finishSelection, landingRotation, REVEAL_MS, SPIN_MS } from './wheel'

const STORAGE_KEY = 'trivia-topic-wheel-v1'
const colors = ['#f5bf54', '#60a5fa', '#c084fc', '#4ade80', '#fb7185', '#22d3ee']
const emptySlot = () => ({ id: crypto.randomUUID(), name: '' })

function loadWheel() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved && Array.isArray(saved.slots) && Array.isArray(saved.used)) {
      return finishSelection(saved, Date.now())
    }
  } catch { /* Start a new wheel if saved data cannot be read. */ }
  return { slots: Array.from({ length: 8 }, emptySlot), used: [], selection: null, rotation: 0 }
}

export default function TopicWheel() {
  const [wheel, setWheel] = useState(loadWheel)
  const [now, setNow] = useState(Date.now)
  const busy = Boolean(wheel.selection)
  const spinning = busy && now < wheel.selection.landsAt
  const selected = wheel.slots.find((slot) => slot.id === wheel.selection?.id)
  const ready = wheel.slots.length > 0 && wheel.slots.every((slot) => slot.name.trim())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wheel))
  }, [wheel])

  useEffect(() => {
    function sync(event) {
      if (event.key === STORAGE_KEY && event.newValue) setWheel(loadWheel())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  useEffect(() => {
    if (!wheel.selection) return
    const timer = window.setInterval(() => {
      const time = Date.now()
      setNow(time)
      setWheel((previous) => finishSelection(previous, time))
    }, 100)
    return () => window.clearInterval(timer)
  }, [wheel.selection])

  function resize(value) {
    const count = Math.max(0, Math.min(40, Math.floor(Number(value) || 0)))
    if (count < wheel.slots.length && wheel.slots.slice(count).some((slot) => slot.name.trim()) &&
      !window.confirm('Remove the topics in the extra spaces?')) return
    setWheel((previous) => ({
      ...previous,
      rotation: 0,
      slots: count < previous.slots.length
        ? previous.slots.slice(0, count)
        : [...previous.slots, ...Array.from({ length: count - previous.slots.length }, emptySlot)],
    }))
  }

  function spin() {
    if (!ready || busy) return
    const index = Math.floor(Math.random() * wheel.slots.length)
    const time = Date.now()
    setNow(time)
    setWheel((previous) => ({
      ...previous,
      rotation: landingRotation(previous.rotation, index, previous.slots.length),
      selection: { id: previous.slots[index].id, landsAt: time + SPIN_MS, removeAt: time + SPIN_MS + REVEAL_MS },
    }))
  }

  return (
    <>
      <div className="wheel-layout">
        <section className="card wheel-settings">
          <h2>Wheel Topics</h2>
          <label className="wheel-count">
            Number of Spaces
            <input type="number" min="0" max="40" step="1" value={wheel.slots.length} disabled={busy} onChange={(event) => resize(event.target.value)} />
          </label>
          <p className="helper-text">Add up to 40 topics. Fill every space before spinning. Selected topics leave the wheel after 10 seconds.</p>
          <div className="wheel-topic-inputs">
            {wheel.slots.map((slot, index) => (
              <label key={slot.id}>
                <span>{index + 1}</span>
                <input aria-label={`Topic for space ${index + 1}`} placeholder="Enter a topic…" maxLength={60} value={slot.name} disabled={busy}
                  onChange={(event) => setWheel((previous) => ({ ...previous, slots: previous.slots.map((item) => item.id === slot.id ? { ...item, name: event.target.value } : item) }))} />
              </label>
            ))}
          </div>
          <button className="button button-secondary" disabled={busy || wheel.slots.length >= 40} onClick={() => resize(wheel.slots.length + 1)}>+ Add Space</button>
        </section>

        <section className="card wheel-play" aria-label="Topic wheel">
          <div className="wheel-disc-wrapper">
            <div className="wheel-pointer" aria-hidden="true" />
            <svg viewBox="0 0 500 500" className="wheel-disc" role="img" aria-label={`${wheel.slots.length} topic spaces`}
              style={{ transform: `rotate(${wheel.rotation}deg)`, transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.7, 0.1, 1)` : 'none' }}>
              {wheel.slots.length === 0 && <circle cx="250" cy="250" r="235" fill="#26354a" />}
              {wheel.slots.map((slot, index) => {
                const step = 360 / wheel.slots.length
                const start = (index * step - 90) * Math.PI / 180
                const end = ((index + 1) * step - 90) * Math.PI / 180
                const middle = (index + 0.5) * step - 90
                const path = `M250 250 L${250 + 235 * Math.cos(start)} ${250 + 235 * Math.sin(start)} A235 235 0 ${step > 180 ? 1 : 0} 1 ${250 + 235 * Math.cos(end)} ${250 + 235 * Math.sin(end)} Z`
                return (
                  <g key={slot.id}>
                    <title>{slot.name || `Space ${index + 1}`}</title>
                    {wheel.slots.length === 1
                      ? <circle cx="250" cy="250" r="235" fill={colors[0]} />
                      : <path d={path} fill={colors[index % colors.length]} stroke="#0b1220" strokeWidth="2" />}
                    <text transform={`translate(250 250) rotate(${middle})`} x="150" y="5" textAnchor="middle" fill="#0b1220" fontSize={wheel.slots.length > 20 ? 9 : 13} fontWeight="800">
                      {(slot.name || `Space ${index + 1}`).length > 17 ? `${slot.name.slice(0, 16)}…` : (slot.name || `Space ${index + 1}`)}
                    </text>
                  </g>
                )
              })}
              <circle cx="250" cy="250" r="24" fill="#0b1220" stroke="#f5bf54" strokeWidth="4" />
            </svg>
          </div>
          <button className="button button-primary wheel-spin" disabled={!ready || busy} onClick={spin}>{spinning ? 'Spinning…' : busy ? 'Topic Selected' : 'Spin the Wheel'}</button>
          <div className="wheel-result" role="status" aria-live="polite">
            {spinning ? <p>Finding your next topic…</p> : selected ? <>
              <h2>{selected.name}</h2>
              <p>Moving to selected topics in {Math.max(0, Math.ceil((wheel.selection.removeAt - now) / 1000))} seconds…</p>
            </> : <p>{wheel.slots.length === 0 ? 'All topics have been selected. Add spaces for a new wheel.' : ready ? 'Ready to pick your next topic.' : 'Enter a topic in every space to start.'}</p>}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="section-title"><div><h2>Selected Topics</h2><p>Topics appear here in the order they were picked.</p></div><span className="section-count">{wheel.used.length} Selected</span></div>
        {wheel.used.length === 0 ? <p className="muted">No topics selected yet.</p> : (
          <ol className="wheel-history">{wheel.used.map((topic) => <li key={topic.id}>{topic.name}</li>)}</ol>
        )}
      </section>
    </>
  )
}

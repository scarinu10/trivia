import PageHeader from '../../components/PageHeader'
import { useStoredGame } from '../../hooks/useStoredGame'
import { useStoredWheel } from '../../hooks/useStoredWheel'
import { emptySlot, landingRotation, REVEAL_MS, SPIN_MS } from './wheel'
import WheelDisc from './WheelDisc'
import './wheel.css'

export default function TopicWheelPage({ embedded = false }) {
  const [game] = useStoredGame()
  const { wheel, setWheel, now, setNow, busy, spinning, selected, ready } = useStoredWheel()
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

  const Container = embedded ? 'div' : 'main'

  return (
    <Container className={embedded ? 'wheel-embedded' : 'admin-page'}>
      {!embedded && <PageHeader view="wheel" eventTitle={game.title} />}
      <div className="dashboard-content">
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
            <WheelDisc wheel={wheel} spinning={spinning} />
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
      </div>
    </Container>
  )
}

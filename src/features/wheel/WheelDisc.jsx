import { SPIN_MS } from './wheel'

const colors = ['#f5bf54', '#60a5fa', '#c084fc', '#4ade80', '#fb7185', '#22d3ee']

export default function WheelDisc({ wheel, spinning }) {
  return (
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
  )
}

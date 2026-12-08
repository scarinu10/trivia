import { openView, returnToDashboard } from '../app/navigation'

const pages = {
  admin: { icon: '🏆', title: 'Control Center' },
  scores: { icon: '✏️', title: 'Score Entry' },
  wheel: { icon: '🎯', title: 'Topic Wheel' },
}

export default function PageHeader({ view, eventTitle }) {
  const page = pages[view]
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-icon">{page.icon}</span>
        <div>
          <div className="eyebrow">{view === 'admin' ? 'TRIVIA NIGHT' : eventTitle}</div>
          <h1>{page.title}</h1>
        </div>
      </div>
      <div className="topbar-actions">
        {view !== 'admin' && <button className="button button-secondary" onClick={returnToDashboard}>Admin Dashboard</button>}
        {view !== 'wheel' && <button className="button button-secondary" onClick={() => openView('wheel')}>Open Topic Wheel ↗</button>}
        {view !== 'scores' && <button className="button button-secondary" onClick={() => openView('scores')}>Open Score Entry ↗</button>}
        <button className="button button-primary" onClick={() => openView('display')}>Open Live Leaderboard ↗</button>
      </div>
    </header>
  )
}

import { useEffect, useMemo, useState } from 'react'
import '../styles/App.css'
import TopicWheelModal from '../features/wheel/TopicWheelModal'

// Separate storage key: your older trivia-night data is not overwritten.
const STORAGE_KEY = 'trivia-night-round-submit-v1'
const STARTER_GAME = {
  title: 'Trivia Night',
  rounds: 4,
  teams: [],
  drafts: {},
  published: {},
  publishedThrough: 0,
}

function readGame() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(STARTER_GAME)
    const saved = JSON.parse(raw)
    return {
      ...STARTER_GAME,
      ...saved,
      teams: Array.isArray(saved.teams) ? saved.teams : [],
      drafts: saved.drafts && typeof saved.drafts === 'object' ? saved.drafts : {},
      published: saved.published && typeof saved.published === 'object' ? saved.published : {},
      publishedThrough: Number(saved.publishedThrough) || 0,
    }
  } catch {
    return structuredClone(STARTER_GAME)
  }
}

function totalFor(teamId, published, publishedThrough) {
  return Array.from({ length: publishedThrough }, (_, index) => {
    const value = published[index + 1]?.[teamId]
    return typeof value === 'number' && Number.isFinite(value) ? value : 0
  }).reduce((sum, value) => sum + value, 0)
}

function calculateStandings(game) {
  const standings = game.teams.map((team) => ({
    ...team,
    total: totalFor(team.id, game.published, game.publishedThrough),
  }))
  standings.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
  let previousTotal = null
  let previousRank = 0
  return standings.map((team, index) => {
    const rank = index > 0 && team.total === previousTotal ? previousRank : index + 1
    previousTotal = team.total
    previousRank = rank
    return { ...team, rank }
  })
}

function App() {
  const [game, setGame] = useState(readGame)
  const [teamName, setTeamName] = useState('')
  const [selectedRound, setSelectedRound] = useState(null)
  const [adminTab, setAdminTab] = useState('setup')
  const [wheelOpen, setWheelOpen] = useState(false)
  const isDisplay = new URLSearchParams(window.location.search).get('view') === 'display'

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(game))
  }, [game])

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const value = JSON.parse(event.newValue)
          setGame(value)
        } catch {
          // Ignore malformed changes from another tab.
        }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const standings = useMemo(() => calculateStandings(game), [game])
  const ranks = useMemo(
    () => Object.fromEntries(standings.map((team) => [team.id, team.rank])),
    [standings]
  )
  const roundNumbers = Array.from({ length: game.rounds }, (_, i) => i + 1)
  const selectedDraft = selectedRound === null ? {} : (game.drafts[selectedRound] || {})
  const isPublished = selectedRound !== null && selectedRound <= game.publishedThrough
  const nextRound = game.publishedThrough + 1
  const canSubmit = selectedRound !== null && (isPublished || selectedRound === nextRound)
  const missingTeams = game.teams.filter((team) => {
    const value = selectedDraft[team.id]
    return value === undefined || value === '' || !Number.isFinite(Number(value))
  })
  const submittedCount = Math.min(game.publishedThrough, game.rounds)

  function addTeam(event) {
    event.preventDefault()
    const name = teamName.trim()
    if (!name) return
    if (game.teams.some((team) => team.name.toLowerCase() === name.toLowerCase())) {
      alert('That team name already exists.')
      return
    }
    setGame((old) => ({
      ...old,
      teams: [...old.teams, { id: crypto.randomUUID(), name }],
    }))
    setTeamName('')
  }

  function renameTeam(id, name) {
    setGame((old) => ({
      ...old,
      teams: old.teams.map((team) => team.id === id ? { ...team, name } : team),
    }))
  }

  function removeTeam(id) {
    if (!window.confirm('Remove this team and its scores from all rounds?')) return
    setGame((old) => {
      const drafts = Object.fromEntries(Object.entries(old.drafts).map(([round, scores]) => {
        const next = { ...scores }
        delete next[id]
        return [round, next]
      }))
      const published = Object.fromEntries(Object.entries(old.published).map(([round, scores]) => {
        const next = { ...scores }
        delete next[id]
        return [round, next]
      }))
      return { ...old, teams: old.teams.filter((team) => team.id !== id), drafts, published }
    })
  }

  function updateDraft(round, id, value) {
    if (value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0)) return
    setGame((old) => ({
      ...old,
      drafts: {
        ...old.drafts,
        [round]: { ...old.drafts[round], [id]: value },
      },
    }))
  }

  function submitRound(event) {
    event.preventDefault()
    if (!game.teams.length) {
      alert('Add at least one team first.')
      return
    }
    if (!canSubmit) {
      alert(`Submit Round ${nextRound} first.`)
      return
    }
    if (missingTeams.length) {
      alert('Enter a score for every team before submitting. Use 0 when needed.')
      return
    }
    if (isPublished && !window.confirm(`Republish corrected scores for Round ${selectedRound}?`)) return

    const scores = Object.fromEntries(
      game.teams.map((team) => [team.id, Number(selectedDraft[team.id])])
    )
    setGame((old) => ({
      ...old,
      published: { ...old.published, [selectedRound]: scores },
      publishedThrough: Math.max(old.publishedThrough, selectedRound),
    }))
    // Close the round after publishing. Open another round from Score Entry.
  }

  function changeRounds(raw) {
    const rounds = Math.max(game.publishedThrough || 1, Math.min(30, Math.floor(Number(raw) || 1)))
    setGame((old) => ({ ...old, rounds }))
    setSelectedRound((round) => round === null ? null : (round <= rounds ? round : null))
  }

  function openDisplay() {
    const url = new URL(window.location.href)
    url.searchParams.set('view', 'display')
    window.open(url.toString(), '_blank', 'noopener')
  }

  function clearGame() {
    if (!window.confirm('Start a new game? This clears every team, draft, and published score.')) return
    setGame(structuredClone(STARTER_GAME))
    setSelectedRound(null)
    setAdminTab('setup')
  }

  function exportGame() {
    const json = JSON.stringify(game, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'trivia-night-backup.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  if (isDisplay) {
    return (
      <main className="display-page">
        <header className="display-header">
          <div>
            <div className="eyebrow">LIVE TRIVIA RESULTS</div>
            <h1>🏆 {game.title}</h1>
            <h2 className="round-subtitle">
              After {submittedCount} {submittedCount === 1 ? 'Round' : 'Rounds'}
            </h2>
          </div>
          <div className="leaderboard-actions">
            <button type="button" className="button button-primary" onClick={() => setWheelOpen(true)}>
              🎡 Open Topic Wheel
            </button>
            <span className="published-tag">PUBLISHED STANDINGS</span>
          </div>
        </header>
        {submittedCount === 0 ? (
          <div className="empty-state big-empty">
            <h2>Results coming soon</h2>
            <p>Standings will appear after Round 1 is submitted.</p>
          </div>
        ) : (
          <div className="table-scroll display-table-scroll">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th><th>Team</th>
                  {Array.from({ length: submittedCount }, (_, i) => (
                    <th key={i}>R{i + 1}</th>
                  ))}
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((team) => (
                  <tr key={team.id} className={team.rank === 1 ? 'first-place' : ''}>
                    <td className="rank-cell">#{team.rank}</td>
                    <td className="name-cell">{team.name}</td>
                    {Array.from({ length: submittedCount }, (_, i) => (
                      <td key={i}>{game.published[i + 1]?.[team.id] ?? '—'}</td>
                    ))}
                    <td className="total-cell">{team.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {wheelOpen && <TopicWheelModal onClose={() => setWheelOpen(false)} />}
      </main>
    )
  }

  return (
    <main className="admin-page">
      <header className="topbar">
        <div>
          <div className="eyebrow">TRIVIA NIGHT</div>
          <h1>🏆 Control Center</h1>
        </div>
        <button className="button primary" onClick={openDisplay}>Open Leaderboard ↗</button>
      </header>

      <div className="dashboard-content">
        <nav className="admin-tabs" aria-label="Admin dashboard sections">
          <button className={`admin-tab ${adminTab === 'setup' ? 'active' : ''}`}
            onClick={() => { setAdminTab('setup'); setSelectedRound(null) }}>Game Setup</button>
          <button className={`admin-tab ${adminTab === 'scoring' ? 'active' : ''}`}
            onClick={() => setAdminTab('scoring')}>Score Entry</button>
          <button className={`admin-tab ${adminTab === 'standings' ? 'active' : ''}`}
            onClick={() => { setAdminTab('standings'); setSelectedRound(null) }}>Published Standings</button>
        </nav>
        <section className="stats-grid">
          <div className="stat-card"><span>TEAMS</span><strong>{game.teams.length}</strong></div>
          <div className="stat-card"><span>ROUNDS PLANNED</span><strong>{game.rounds}</strong></div>
          <div className="stat-card"><span>ROUNDS PUBLISHED</span><strong>{submittedCount}</strong></div>
        </section>

        {adminTab === 'setup' && <>
        <section className="card">
          <h2>Game Settings</h2>
          <div className="settings-grid">
            <label>Event Name
              <input value={game.title} onChange={(e) => setGame((old) => ({ ...old, title: e.target.value }))} />
            </label>
            <label>Number of Rounds
              <input type="number" min={Math.max(1, game.publishedThrough)} max="30"
                value={game.rounds} onChange={(e) => changeRounds(e.target.value)} />
            </label>
          </div>
        </section>

        <section className="card">
          <h2>Team Management</h2>
          <p className="muted">Teams stay in this order for score entry.</p>
          <form className="add-team-form" onSubmit={addTeam}>
            <input placeholder="Enter team name" maxLength={60} value={teamName}
              onChange={(e) => setTeamName(e.target.value)} />
            <button type="submit" className="button primary">+ Add Team</button>
          </form>
          <div className="team-list">
            {game.teams.map((team, i) => (
              <div className="team-list-item" key={team.id}>
                <span className="team-number">{i + 1}</span>
                <input aria-label={`Team ${i + 1} name`} value={team.name}
                  onChange={(e) => renameTeam(team.id, e.target.value)} />
                <button className="button danger small" type="button" onClick={() => removeTeam(team.id)}>Remove</button>
              </div>
            ))}
          </div>
        </section>

        </>}

        {adminTab === 'scoring' && <section className="card">
          <div className="section-heading">
            <div>
              <h2>Score Entry</h2>
              <p className="muted">Enter scores privately, then submit to publish.</p>
            </div>
            <span className="status-tag">{selectedRound === null ? 'No round open' : isPublished ? 'Published' : 'Not published'}</span>
          </div>
          <p className="muted">Select a round below and click Open Round to enter or correct scores. Team order stays fixed.</p>
          <div className="round-picker">
            {roundNumbers.map((round) => (
              <div key={round} className="round-choice">
                <span>Round {round} {round <= game.publishedThrough ? '✓ Published' : 'Not published'}</span>
                <button type="button" className="button secondary small"
                  onClick={() => setSelectedRound(round)}>
                  {selectedRound === round ? 'Opened' : 'Open Round'}
                </button>
              </div>
            ))}
          </div>
          {selectedRound !== null && <>
            <div className="section-heading opened-round-heading">
              <h3>Round {selectedRound} Scores</h3>
              <button className="button secondary small" type="button" onClick={() => setSelectedRound(null)}>Close Round</button>
            </div>
          {isPublished && <p className="notice">This round has been published. You can correct scores and click Republish Round to apply the correction.</p>}
          {!canSubmit && <p className="notice">You may enter scores now, but Round {nextRound} must be published before this round.</p>}
          <form onSubmit={submitRound}>
            <div className="table-scroll">
              <table className="score-table">
                <thead><tr><th>Team (entry order)</th><th>Round {selectedRound} Score</th></tr></thead>
                <tbody>
                  {game.teams.map((team) => (
                    <tr key={team.id}>
                      <td className="name-cell">{team.name}</td>
                      <td><input type="number" min="0" step="any" className="score-input"
                        aria-label={`Round ${selectedRound} score for ${team.name}`}
                        placeholder="Enter score"
                        value={selectedDraft[team.id] ?? ''}
                        onChange={(e) => updateDraft(selectedRound, team.id, e.target.value)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="submit-row">
              <span className="muted">{game.teams.length - missingTeams.length} of {game.teams.length} scores entered</span>
              <button className="button primary" type="submit"
                disabled={!canSubmit || missingTeams.length > 0 || game.teams.length === 0}>
                {isPublished ? `Republish Round ${selectedRound}` : `Submit Round ${selectedRound} Scores`}
              </button>
            </div>
          </form>
          </>}
        </section>}

        {adminTab === 'standings' && <section className="card">
          <h2>Published Standings</h2>
          <p className="muted">After {submittedCount} {submittedCount === 1 ? 'Round' : 'Rounds'}. Draft scores do not affect this table.</p>
          {submittedCount === 0 ? (
            <div className="empty-state">Submit Round 1 to reveal the first standings.</div>
          ) : (
            <div className="table-scroll">
              <table className="score-table">
                <thead><tr><th>Rank</th><th>Team</th><th>Total</th></tr></thead>
                <tbody>
                  {standings.map((team) => (
                    <tr key={team.id}><td>#{ranks[team.id]}</td><td className="name-cell">{team.name}</td><td className="total-cell">{team.total}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>}

        <div className="bottom-actions">
          <button className="button secondary" onClick={exportGame}>Download Backup</button>
          <button className="button danger" onClick={clearGame}>Start New Game</button>
        </div>
      </div>
    </main>
  )
}

export default App

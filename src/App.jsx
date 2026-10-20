
import { useEffect, useState } from 'react'
import './App.css'
import { getRoundScore, normalizeGame, toggleAnswer } from './scoring'
import ScoreEntry from './ScoreEntry'
import TopicWheel from './TopicWheel'

const STORAGE_KEY = 'trivia-night-v1'

const initialGame = {
  title: 'Trivia Night',
  rounds: 4,
  questionsPerRound: 10,
  teams: [],
}

function loadGame() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? normalizeGame(JSON.parse(saved), initialGame) : initialGame
  } catch {
    return initialGame
  }
}

function getTotal(team, rounds, questionsPerRound) {
  return Array.from(
    { length: rounds },
    (_, index) => getRoundScore(team, index, questionsPerRound)
  ).reduce((sum, value) => sum + value, 0)
}

function getRankings(game) {
  const sorted = [...game.teams]
    .map((team) => ({
      ...team,
      total: getTotal(team, game.rounds, game.questionsPerRound),
    }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))

  return sorted.map((team, index) => ({
    ...team,
    rank:
      index > 0 && team.total === sorted[index - 1].total
        ? sorted.findIndex((t) => t.total === team.total) + 1
        : index + 1,
  }))
}

function App() {
  const [game, setGame] = useState(loadGame)
  const [newTeam, setNewTeam] = useState('')
  const [view] = useState(
    new URLSearchParams(window.location.search).get('view')
  )

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(game))
  }, [game])

  useEffect(() => {
    function syncFromStorage(event) {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          setGame(normalizeGame(JSON.parse(event.newValue), initialGame))
        } catch {
          // Ignore invalid saved data
        }
      }
    }

    window.addEventListener('storage', syncFromStorage)
    return () => window.removeEventListener('storage', syncFromStorage)
  }, [])

  const rankings = getRankings(game)
  const leader = rankings[0]
  const roundNumbers = Array.from(
    { length: game.rounds },
    (_, index) => index
  )

  function addTeam(event) {
    event.preventDefault()
    const name = newTeam.trim()

    if (!name) return

    if (
      game.teams.some(
        (team) => team.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      alert('A team with that name already exists.')
      return
    }

    setGame((previous) => ({
      ...previous,
      teams: [
        ...previous.teams,
        {
          id: crypto.randomUUID(),
          name,
          answers: {},
        },
      ],
    }))

    setNewTeam('')
  }

  function changeTeamName(id, name) {
    setGame((previous) => ({
      ...previous,
      teams: previous.teams.map((team) =>
        team.id === id ? { ...team, name } : team
      ),
    }))
  }

  function removeTeam(id) {
    if (!window.confirm('Remove this team and all its scores?')) return

    setGame((previous) => ({
      ...previous,
      teams: previous.teams.filter((team) => team.id !== id),
    }))
  }

  function updateAnswer(id, round, question, checked) {
    setGame((previous) => ({
      ...previous,
      teams: previous.teams.map((team) =>
        team.id === id
          ? toggleAnswer(team, round, question, checked)
          : team
      ),
    }))
  }

  function changeRounds(value) {
    const number = Math.max(1, Math.min(30, Number(value) || 1))
    setGame((previous) => ({ ...previous, rounds: number }))
  }

  function openLeaderboard() {
    openView('display')
  }

  function openView(name) {
    const url = new URL(window.location.href)
    url.searchParams.set('view', name)
    window.open(url.toString(), '_blank')
  }

  function returnToDashboard() {
    const url = new URL(window.location.href)
    url.searchParams.delete('view')
    window.location.href = url.toString()
  }

  function resetScores() {
    if (!window.confirm('Clear ALL scores? Team names will be kept.')) return

    setGame((previous) => ({
      ...previous,
      teams: previous.teams.map((team) => ({
        ...team,
        answers: {},
      })),
    }))
  }

  function resetEverything() {
    if (!window.confirm('Delete all teams and scores? This cannot be undone.'))
      return

    setGame({ ...initialGame, teams: [] })
  }

  if (view === 'scores' || view === 'wheel') {
    return (
      <main className="admin-page">
        <header className="topbar">
          <div className="brand">
            <span className="brand-icon">{view === 'wheel' ? '🎯' : '✏️'}</span>
            <div>
              <div className="eyebrow">{game.title}</div>
              <h1>{view === 'wheel' ? 'Topic Wheel' : 'Score Entry'}</h1>
            </div>
          </div>
          <div className="topbar-actions">
            <button className="button button-secondary" onClick={returnToDashboard}>Admin Dashboard</button>
            <button className="button button-secondary" onClick={() => openView(view === 'wheel' ? 'scores' : 'wheel')}>{view === 'wheel' ? 'Open Score Entry ↗' : 'Open Topic Wheel ↗'}</button>
            <button className="button button-primary" onClick={openLeaderboard}>Open Live Leaderboard ↗</button>
          </div>
        </header>
        <div className="dashboard-content">
          {view === 'wheel' ? <TopicWheel /> : <ScoreEntry game={game} rankings={rankings} updateAnswer={updateAnswer} />}
        </div>
      </main>
    )
  }

  if (view === 'display') {
    return (
      <main className="display-page">
        <div className="display-header">
          <div>
            <div className="eyebrow">LIVE TRIVIA RESULTS</div>
            <h1>🏆 {game.title}</h1>
            <p>Every point counts. Who will take the crown?</p>
          </div>
          <div className="live-indicator">
            <span className="live-dot" />
            LIVE LEADERBOARD
          </div>
        </div>

        <div className="display-summary">
          <span>{game.teams.length} Teams Competing</span>
          <span>{game.rounds} Rounds</span>
          <span>Automatically Ranked</span>
        </div>

        {rankings.length === 0 ? (
          <div className="empty-state">
            <h2>Waiting for teams...</h2>
            <p>Add teams from the admin dashboard to get started.</p>
          </div>
        ) : (
          <div className="leaderboard-table-wrapper">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Team</th>
                  {roundNumbers.map((round) => (
                    <th key={round}>R{round + 1}</th>
                  ))}
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {rankings.map((team) => (
                  <tr
                    key={team.id}
                    className={team.rank === 1 ? 'first-place' : ''}
                  >
                    <td className="rank-number">
                      {team.rank === 1
                        ? '🥇'
                        : team.rank === 2
                          ? '🥈'
                          : team.rank === 3
                            ? '🥉'
                            : `#${team.rank}`}
                    </td>
                    <td className="team-name">{team.name}</td>
                    {roundNumbers.map((round) => (
                      <td key={round} className="round-result">
                        {getRoundScore(team, round, game.questionsPerRound)}
                      </td>
                    ))}
                    <td className="total-result">{team.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="display-footer">
          <span>🎤 Let the trivia begin!</span>
          <button
            className="button button-secondary"
            onClick={returnToDashboard}
          >
            Admin Dashboard
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">🏆</span>
          <div>
            <div className="eyebrow">TRIVIA NIGHT</div>
            <h1>Control Center</h1>
          </div>
        </div>

        <div className="topbar-actions">
          <button className="button button-secondary" onClick={() => openView('wheel')}>Open Topic Wheel ↗</button>
          <button className="button button-secondary" onClick={() => openView('scores')}>Open Score Entry ↗</button>
          <button className="button button-primary" onClick={openLeaderboard}>Open Live Leaderboard ↗</button>
        </div>
      </header>

      <div className="dashboard-content">
        <section className="page-intro">
          <h2>Game Management</h2>
          <p>Manage teams, rounds, and scores from one place.</p>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span>COMPETING TEAMS</span>
            <strong>{game.teams.length}</strong>
          </div>
          <div className="stat-card">
            <span>TOTAL ROUNDS</span>
            <strong>{game.rounds}</strong>
          </div>
          <div className="stat-card">
            <span>CURRENT LEADER</span>
            <strong className="leader-text">
              {leader ? leader.name : 'No teams yet'}
            </strong>
          </div>
        </section>

        <section className="card">
          <div className="section-title">
            <div>
              <h3>⚙️ Game Settings</h3>
              <p>Customize your trivia event.</p>
            </div>
          </div>

          <div className="settings-grid">
            <label>
              Event Name
              <input
                type="text"
                value={game.title}
                onChange={(event) =>
                  setGame((previous) => ({
                    ...previous,
                    title: event.target.value,
                  }))
                }
                placeholder="Trivia Night"
              />
            </label>

            <label>
              Number of Rounds
              <input
                type="number"
                min="1"
                max="30"
                value={game.rounds}
                onChange={(event) => changeRounds(event.target.value)}
              />
            </label>
            <label>
              Questions per Round
              <input
                type="number"
                min="1"
                step="1"
                value={game.questionsPerRound}
                onChange={(event) =>
                  setGame((previous) => ({
                    ...previous,
                    questionsPerRound: Math.max(
                      1,
                      Math.floor(Number(event.target.value) || 1)
                    ),
                  }))
                }
              />
            </label>
          </div>
          <p className="helper-text">
            You can change the number of rounds and questions per round at any time.
          </p>
        </section>

        <section className="card">
          <div className="section-title">
            <div>
              <h3>👥 Team Management</h3>
              <p>Add your competing trivia teams.</p>
            </div>
            <span className="section-count">{game.teams.length} Teams</span>
          </div>

          <form className="add-team-form" onSubmit={addTeam}>
            <input
              type="text"
              value={newTeam}
              onChange={(event) => setNewTeam(event.target.value)}
              placeholder="Enter a team name..."
              maxLength={60}
            />
            <button type="submit" className="button button-primary">
              + Add Team
            </button>
          </form>

          {game.teams.length > 0 && (
            <div className="team-list">
              {game.teams.map((team, index) => (
                <div key={team.id} className="team-list-item">
                  <span className="team-number">{index + 1}</span>
                  <input
                    type="text"
                    aria-label={`Name for team ${index + 1}`}
                    value={team.name}
                    onChange={(event) =>
                      changeTeamName(team.id, event.target.value)
                    }
                  />
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => removeTeam(team.id)}
                    aria-label={`Remove ${team.name}`}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="danger-zone">
          <button className="button button-secondary" onClick={resetScores}>
            Clear Scores
          </button>
          <button className="button button-danger" onClick={resetEverything}>
            Reset Entire Game
          </button>
        </div>
      </div>
    </main>
  )
}

export default App

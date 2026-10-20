import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import { initialGame, useStoredGame } from '../../hooks/useStoredGame'
import { getRankings } from '../scoring/scoring'
import './admin.css'

export default function AdminPage() {
  const [game, setGame] = useStoredGame()
  const [newTeam, setNewTeam] = useState('')
  const leader = getRankings(game)[0]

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

  function changeRounds(value) {
    const number = Math.max(1, Math.min(30, Number(value) || 1))
    setGame((previous) => ({ ...previous, rounds: number }))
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

  return (
    <main className="admin-page">
      <PageHeader view="admin" />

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

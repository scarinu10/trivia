import { returnToDashboard } from '../../app/navigation'
import { useStoredGame } from '../../hooks/useStoredGame'
import { getRankings, getRoundScore } from '../scoring/scoring'
import './leaderboard.css'

export default function LeaderboardPage() {
  const [game] = useStoredGame()
  const rankings = getRankings(game)
  const roundNumbers = Array.from({ length: game.rounds }, (_, index) => index)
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

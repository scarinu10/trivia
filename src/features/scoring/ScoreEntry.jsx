import { useEffect, useRef, useState } from 'react'
import { getRoundScore } from './scoring'
import QuestionMatrix from './QuestionMatrix'

export default function ScoreEntry({ game, rankings, updateAnswer }) {
  const [activeRound, setActiveRound] = useState(null)
  const matrixCloseRef = useRef(null)
  const roundTriggerRef = useRef(null)
  const matrixOpen = activeRound !== null && activeRound < game.rounds
  const roundNumbers = Array.from({ length: game.rounds }, (_, index) => index)

  useEffect(() => {
    if (!matrixOpen) return
    matrixCloseRef.current?.focus({ preventScroll: true })
    const trigger = roundTriggerRef.current
    return () => trigger?.focus({ preventScroll: true })
  }, [matrixOpen])

  return (
    <section className="card">
      <div className="section-title">
        <div>
          <h3>✏️ Score Entry</h3>
          <p>Click a round header to mark correct answers. Each check is worth 100 points.</p>
        </div>
        <span className="section-count">Autosaved</span>
      </div>

      <div className="score-entry-stage">
        <div className="score-entry-base" inert={matrixOpen}>
          {rankings.length === 0 ? (
            <div className="empty-state">
              <h3>No teams added yet</h3>
              <p>Add your first team to begin entering scores.</p>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="score-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Team</th>
                    {roundNumbers.map((round) => (
                      <th key={round}>
                        <button
                          className="round-header-button"
                          aria-expanded={activeRound === round}
                          aria-controls="round-matrix"
                          onClick={(event) => {
                            roundTriggerRef.current = event.currentTarget
                            setActiveRound(activeRound === round ? null : round)
                          }}
                        >
                          Round {round + 1} <span aria-hidden="true">{activeRound === round ? '▴' : '▾'}</span>
                        </button>
                      </th>
                    ))}
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {game.teams.map((team) => (
                    <tr key={team.id}>
                      <td className="rank-cell">#{rankings.find((ranked) => ranked.id === team.id).rank}</td>
                      <td className="name-cell">{team.name}</td>
                      {roundNumbers.map((round) => (
                        <td key={round}>
                          {getRoundScore(team, round, game.questionsPerRound)}
                        </td>
                      ))}
                      <td className="total-cell">{rankings.find((ranked) => ranked.id === team.id).total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {matrixOpen && (
          <QuestionMatrix
            game={game}
            round={activeRound}
            updateAnswer={updateAnswer}
            onClose={() => setActiveRound(null)}
            closeButtonRef={matrixCloseRef}
          />
        )}
      </div>
    </section>
  )
}

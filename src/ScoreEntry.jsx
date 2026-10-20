import { useEffect, useRef, useState } from 'react'
import { getRoundScore } from './scoring'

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
          <section
            id="round-matrix"
            className="round-matrix"
            aria-labelledby="round-matrix-title"
            onKeyDown={(event) => {
              if (event.key === 'Escape') setActiveRound(null)
            }}
          >
            <div className="section-title">
              <div>
                <h3 id="round-matrix-title">Round {activeRound + 1} — Correct Answers</h3>
                <p>Check a correct answer to add 100 points. Uncheck it to remove 100.</p>
              </div>
              <button ref={matrixCloseRef} className="matrix-close" aria-label="Close question matrix" onClick={() => setActiveRound(null)}>✕</button>
            </div>
            {game.teams.length === 0 ? <p className="muted">Add a team to begin scoring.</p> : (
              <div className="table-scroll">
                <table className="score-table matrix-table">
                  <thead>
                    <tr>
                      <th scope="col">Team</th>
                      {Array.from({ length: game.questionsPerRound }, (_, question) => (
                        <th scope="col" key={question}>Q{question + 1}</th>
                      ))}
                      <th scope="col">Round Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {game.teams.map((team) => (
                      <tr key={team.id}>
                        <th scope="row">{team.name}</th>
                        {Array.from({ length: game.questionsPerRound }, (_, question) => (
                          <td key={question}>
                            <label className="answer-cell">
                              <input
                                type="checkbox"
                                checked={Boolean(team.answers?.[activeRound]?.[question])}
                                aria-label={`${team.name}, round ${activeRound + 1}, question ${question + 1}`}
                                onChange={(event) => updateAnswer(team.id, activeRound, question, event.target.checked)}
                              />
                            </label>
                          </td>
                        ))}
                        <td className="total-cell">{getRoundScore(team, activeRound, game.questionsPerRound)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
          </div>
        </section>
  )
}

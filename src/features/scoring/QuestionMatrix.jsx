import { getRoundScore } from './scoring'

export default function QuestionMatrix({ game, round, updateAnswer, onClose, closeButtonRef }) {
  return (
    <section
      id="round-matrix"
      className="round-matrix"
      aria-labelledby="round-matrix-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
    >
      <div className="section-title">
        <div>
          <h3 id="round-matrix-title">Round {round + 1} — Correct Answers</h3>
          <p>Check a correct answer to add 100 points. Uncheck it to remove 100.</p>
        </div>
        <button ref={closeButtonRef} className="matrix-close" aria-label="Close question matrix" onClick={onClose}>✕</button>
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
                          checked={Boolean(team.answers?.[round]?.[question])}
                          aria-label={`${team.name}, round ${round + 1}, question ${question + 1}`}
                          onChange={(event) => updateAnswer(team.id, round, question, event.target.checked)}
                        />
                      </label>
                    </td>
                  ))}
                  <td className="total-cell">{getRoundScore(team, round, game.questionsPerRound)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

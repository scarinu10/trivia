export const POINTS_PER_QUESTION = 100

export function normalizeGame(saved, defaults) {
  const game = { ...defaults, ...saved }
  return {
    ...game,
    teams: game.teams.map((team) => ({
      id: team.id,
      name: team.name,
      answers: team.answers || {},
    })),
  }
}

export function getRoundScore(team, round, questionsPerRound) {
  const correct = (team.answers?.[round] || [])
    .slice(0, questionsPerRound).filter(Boolean).length
  return correct * POINTS_PER_QUESTION
}

export function toggleAnswer(team, round, question, checked) {
  const answers = [...(team.answers?.[round] || [])]
  answers[question] = checked
  return { ...team, answers: { ...team.answers, [round]: answers } }
}

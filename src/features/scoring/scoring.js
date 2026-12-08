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

export function getTotal(team, rounds, questionsPerRound) {
  return Array.from(
    { length: rounds },
    (_, index) => getRoundScore(team, index, questionsPerRound)
  ).reduce((sum, value) => sum + value, 0)
}

export function getRankings(game) {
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


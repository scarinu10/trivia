import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getRankings, getRoundScore, normalizeGame, toggleAnswer } from './scoring.js'

test('checks add 100 once, unchecks remove 100, and teams and rounds stay independent', () => {
  const team = { id: 'one', answers: {} }
  const checked = toggleAnswer(team, 0, 2, true)
  assert.equal(getRoundScore(checked, 0, 10), 100)
  assert.equal(getRoundScore(toggleAnswer(checked, 0, 2, true), 0, 10), 100)
  assert.equal(getRoundScore(toggleAnswer(checked, 0, 2, false), 0, 10), 0)
  assert.equal(getRoundScore(checked, 1, 10), 0)
  assert.equal(getRoundScore(team, 0, 10), 0)
})

test('question counts exclude hidden answers and restore them when increased', () => {
  const team = toggleAnswer({ answers: {} }, 0, 4, true)
  assert.equal(getRoundScore(team, 0, 4), 0)
  assert.equal(getRoundScore(team, 0, 5), 100)
})

test('old manual scores are discarded and only checkbox answers count', () => {
  const defaults = { rounds: 4, questionsPerRound: 10, teams: [] }
  const saved = { teams: [{ id: 'one', scores: { 0: 250, 1: -50, 2: 1400 } }] }
  const game = normalizeGame(saved, defaults)
  const team = game.teams[0]
  assert.equal(getRoundScore(team, 0, 10), 0)
  assert.equal(getRoundScore(team, 1, 10), 0)
  assert.equal(getRoundScore(team, 2, 10), 0)
  assert.equal('scores' in team, false)
  assert.equal(getRoundScore(toggleAnswer(team, 0, 2, true), 0, 10), 100)
  assert.deepEqual(normalizeGame(JSON.parse(JSON.stringify(game)), defaults), game)
})

test('saved checkboxes survive while manual score offsets are removed', () => {
  const saved = { teams: [{ id: 'one', name: 'Team One', answers: { 0: [true, false, true] }, scoreOffsets: { 0: 50 }, scores: { 0: 250 } }] }
  const game = normalizeGame(saved, { questionsPerRound: 10 })
  assert.equal(getRoundScore(game.teams[0], 0, 10), 200)
  assert.equal('scoreOffsets' in game.teams[0], false)
  assert.deepEqual(game.teams[0].answers, saved.teams[0].answers)
})

test('standings preserve competition ties, alphabetical tie ordering, and active rounds', () => {
  const teams = [
    { id: 'a', name: 'Zebra', answers: { 0: [true, true], 1: [true] } },
    { id: 'b', name: 'Alpha', answers: { 0: [true, true] } },
    { id: 'c', name: 'Third', answers: { 0: [true] } },
  ]
  const game = { teams, rounds: 1, questionsPerRound: 2 }
  const rankings = getRankings(game)
  assert.deepEqual(rankings.map((team) => [team.name, team.rank, team.total]), [
    ['Alpha', 1, 200], ['Zebra', 1, 200], ['Third', 3, 100],
  ])
  assert.equal(getRankings({ ...game, rounds: 2 })[0].name, 'Zebra')
  assert.equal('rank' in teams[0], false)
})

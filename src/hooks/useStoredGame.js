import { useSyncExternalStore } from 'react'
import { createStoredStore } from '../lib/storedStore'
import { normalizeGame } from '../features/scoring/scoring'

export const initialGame = {
  title: 'Trivia Night',
  rounds: 4,
  questionsPerRound: 10,
  teams: [],
}

const gameStore = createStoredStore({
  key: 'trivia-night-v1',
  createDefault: () => ({ ...initialGame, teams: [] }),
  normalize: (saved) => normalizeGame(saved, initialGame),
})

export function useStoredGame() {
  const game = useSyncExternalStore(gameStore.subscribe, gameStore.getSnapshot)
  return [game, gameStore.set]
}

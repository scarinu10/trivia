import PageHeader from '../../components/PageHeader'
import { useStoredGame } from '../../hooks/useStoredGame'
import { getRankings, toggleAnswer } from './scoring'
import ScoreEntry from './ScoreEntry'
import './scoring.css'

export default function ScoreEntryPage() {
  const [game, setGame] = useStoredGame()

  function updateAnswer(id, round, question, checked) {
    setGame((previous) => ({
      ...previous,
      teams: previous.teams.map((team) => team.id === id
        ? toggleAnswer(team, round, question, checked)
        : team),
    }))
  }

  return (
    <main className="admin-page">
      <PageHeader view="scores" eventTitle={game.title} />
      <div className="dashboard-content">
        <ScoreEntry game={game} rankings={getRankings(game)} updateAnswer={updateAnswer} />
      </div>
    </main>
  )
}

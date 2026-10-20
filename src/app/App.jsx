import { getView } from './navigation'
import AdminPage from '../features/admin/AdminPage'
import ScoreEntryPage from '../features/scoring/ScoreEntryPage'
import LeaderboardPage from '../features/leaderboard/LeaderboardPage'
import TopicWheelPage from '../features/wheel/TopicWheelPage'

export default function App() {
  switch (getView()) {
    case 'scores': return <ScoreEntryPage />
    case 'display': return <LeaderboardPage />
    case 'wheel': return <TopicWheelPage />
    default: return <AdminPage />
  }
}

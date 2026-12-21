import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Khoa (SCRUM-310)
export function ProgressPage() {
  return (
    <ScaffoldPage
      title="Progress"
      description="Learning dashboard: where the learner stands."
      screens={[
        { name: 'Progress dashboard', note: 'KpiCard, charts and a streak or today summary' },
        { name: 'Today queue', note: 'cards due today with a link to Flashcards' },
      ]}
      uses={['KpiCard', 'StatCard', 'ChartCard', 'LineChart', 'Leaderboard', 'Progress']}
      doc="docs/ui/study-space.md"
    />
  )
}

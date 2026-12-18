import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Nguyen (SCRUM-308)
export function MonitoringPage() {
  return (
    <ScaffoldPage
      title="Monitoring"
      description="Usage and health dashboard for admins."
      screens={[
        { name: 'Overview', note: 'StatCard and KpiCard row' },
        { name: 'Charts', note: 'usage over time, top models, activity feed' },
      ]}
      uses={['StatCard', 'KpiCard', 'ChartCard', 'LineChart', 'BarChart', 'Leaderboard', 'ActivityFeed', 'RangeTabs']}
      doc="docs/ui/qa-admin.md"
    />
  )
}

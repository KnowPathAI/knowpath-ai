import { useState } from 'react'
import { Database, MessageCircle, Users } from 'lucide-react'
import { BarChart } from '@/components/charts/bar-chart'
import { DonutChart } from '@/components/charts/donut-chart'
import { LineChart } from '@/components/charts/line-chart'
import { ActivityFeed } from '@/components/shared/activity-feed'
import { KpiCard } from '@/components/shared/kpi-card'
import { Leaderboard } from '@/components/shared/leaderboard'
import { RangeTabs } from '@/components/shared/range-tabs'
import { ChartCard } from '@/components/shared/chart-card'
import { StatCard } from '@/components/shared/stat-card'
import { dailySeries, topModels } from '@/mocks/kb'
import { Block, DocPage } from './Block'

const series = (n: number) =>
  dailySeries(100, 40)
    .slice(0, n)
    .map((d) => d.value)
const FEED = [
  {
    id: '1',
    text: (
      <>
        <b>Minh</b> imported lecture-03.pdf
      </>
    ),
    time: '2m',
  },
  {
    id: '2',
    text: (
      <>
        <b>Hai Dang</b> edited the page Overfitting
      </>
    ),
    time: '1h',
  },
  {
    id: '3',
    text: (
      <>
        Source <b>week5-slides.pptx</b> failed to parse
      </>
    ),
    time: '3h',
  },
  {
    id: '4',
    text: (
      <>
        <b>Khoa</b> joined the workspace
      </>
    ),
    time: '1d',
  },
]

export function DashboardPage() {
  const [range, setRange] = useState('30d')
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90
  const data = dailySeries(120, 40).slice(0, Math.min(days, 30))
  return (
    <DocPage
      title="Dashboard"
      description="Library of dashboard parts, composed into one example."
      actions={<RangeTabs value={range} onChange={setRange} options={['7d', '30d', '90d']} />}
    >
      <Block title="Stat cards">
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard icon={Users} label="Active users" value="119" />
          <StatCard icon={Database} tone="primary" label="Tokens" value="613,171" delta={45.5} />
          <StatCard icon={MessageCircle} label="Messages" value="4,426" delta={-18.4} />
        </div>
      </Block>
      <Block title="KPI cards with sparkline">
        <div className="grid gap-4 md:grid-cols-3">
          <KpiCard label="Questions" value="1,284" delta={12.4} series={series(14)} />
          <KpiCard label="Answers with citations" value="96%" delta={2.1} series={series(10)} />
          <KpiCard label="Avg. response time" value="2.4s" delta={-8.2} series={series(12)} />
        </div>
      </Block>
      <Block title="Charts">
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Messages over time">
            <LineChart data={data} />
          </ChartCard>
          <ChartCard title="Daily volume">
            <BarChart data={data.slice(0, 14)} />
          </ChartCard>
          <ChartCard title="Sources by type">
            <DonutChart
              data={[
                { label: 'PDF', value: 62 },
                { label: 'Slides', value: 21 },
                { label: 'Video', value: 11 },
                { label: 'Web', value: 6 },
              ]}
            />
          </ChartCard>
          <ChartCard title="Top models">
            <Leaderboard items={topModels.map((m) => ({ name: m.name, value: m.messages }))} unit="msgs" />
          </ChartCard>
        </div>
      </Block>
      <Block title="Activity feed">
        <div className="max-w-xl rounded-xl border border-border p-4">
          <ActivityFeed items={FEED} />
        </div>
      </Block>
    </DocPage>
  )
}

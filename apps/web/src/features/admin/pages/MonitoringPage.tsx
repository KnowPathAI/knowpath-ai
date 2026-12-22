import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { BarChart } from '@/components/charts/bar-chart'
import { LineChart } from '@/components/charts/line-chart'
import { ChartCard } from '@/components/shared/chart-card'
import { DataTable, type DataColumn } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { KpiCard } from '@/components/shared/kpi-card'
import { PageHeader } from '@/components/shared/page-header'
import { ProcessStatusBadge } from '@/components/shared/process-status-badge'
import { RangeTabs } from '@/components/shared/range-tabs'
import { UsageMeter } from '@/components/shared/usage-meter'
import { useDemoState } from '@/lib/demo-state'
import {
  backgroundJobs,
  evalResults,
  monitorRanges,
  monitoringFor,
  services,
  type BackgroundJob,
  type MonitorRange,
  type ServiceHealth,
} from '@/mocks/qa-admin'

const healthTone = { healthy: 'success', degraded: 'warning', down: 'danger' } as const
const healthLabel = { healthy: 'Healthy', degraded: 'Degraded', down: 'Down' } as const

const serviceColumns: DataColumn<ServiceHealth>[] = [
  { id: 'name', header: 'Service', cell: (s) => <span className="font-medium">{s.name}</span> },
  { id: 'status', header: 'Status', cell: (s) => <Badge tone={healthTone[s.status]}>{healthLabel[s.status]}</Badge> },
  { id: 'detail', header: 'Detail', cell: (s) => <span className="text-muted-foreground">{s.detail}</span> },
]

const jobColumns: DataColumn<BackgroundJob>[] = [
  { id: 'type', header: 'Job', cell: (j) => j.type },
  { id: 'target', header: 'Target', cell: (j) => <span className="break-all">{j.target}</span> },
  { id: 'status', header: 'Status', cell: (j) => <ProcessStatusBadge status={j.status} /> },
  { id: 'started', header: 'Started', cell: (j) => j.started },
  { id: 'duration', header: 'Duration', cell: (j) => j.duration },
]

export function MonitoringPage() {
  const { state: demo, clear } = useDemoState()
  const [range, setRange] = useState<MonitorRange>('7d')
  const data = monitoringFor(range)
  const failedJobs = backgroundJobs.filter((j) => j.status === 'failed').length

  return (
    <div className="mx-auto grid max-w-[1000px] grid-cols-1 gap-8 p-4 sm:p-8">
      <PageHeader
        title="Monitoring"
        description="How the platform is used and whether it is healthy."
        actions={
          <RangeTabs value={range} onChange={(value) => setRange(value as MonitorRange)} options={monitorRanges} />
        }
      />
      {demo === 'loading' ? (
        <div role="status" aria-label="Loading monitoring" className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-56" />
        </div>
      ) : demo === 'error' ? (
        <Alert tone="danger" title="Could not load monitoring data">
          The metrics service did not respond.
          <Button variant="outline" size="sm" className="mt-2 block" onClick={clear}>
            Try again
          </Button>
        </Alert>
      ) : demo === 'empty' ? (
        <EmptyState
          title="No data for this period"
          description="Metrics appear after the first questions are asked. Try a longer range."
        />
      ) : (
        <>
          <section aria-label="Key numbers" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.kpis.map((kpi) => (
              <KpiCard key={kpi.label} {...kpi} />
            ))}
          </section>
          <section aria-label="Trends" className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="LLM latency" description="Median answer time in ms">
              <LineChart data={data.latency} />
            </ChartCard>
            <ChartCard title="Token usage" description="Thousands of tokens per period">
              <BarChart data={data.tokens} />
            </ChartCard>
          </section>
          <section aria-label="Infrastructure health" className="grid gap-3">
            <h2 className="text-lg font-semibold">Infrastructure health</h2>
            <DataTable label="Service health" rows={services} columns={serviceColumns} getRowId={(s) => s.name} />
          </section>
          <section aria-label="Background jobs" className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold">Background jobs</h2>
              {failedJobs > 0 && <Badge tone="danger">{failedJobs} failed</Badge>}
            </div>
            <DataTable label="Background jobs" rows={backgroundJobs} columns={jobColumns} getRowId={(j) => j.id} />
          </section>
          <section aria-label="AI evaluation" className="grid gap-3">
            <div>
              <h2 className="text-lg font-semibold">AI evaluation</h2>
              <p className="text-sm text-muted-foreground">Latest run on the project question set (from CI).</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {evalResults.map((result) => (
                <div key={result.name} className="grid gap-2 rounded-xl border border-border p-4">
                  <UsageMeter label={result.name} used={result.value} limit={100} unit={result.unit} warningAt={1} />
                  <p className="text-xs text-muted-foreground">
                    Target {result.target}
                    {result.unit}{' '}
                    <Badge tone={result.value >= result.target ? 'success' : 'warning'}>
                      {result.value >= result.target ? 'Met' : 'Below target'}
                    </Badge>
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

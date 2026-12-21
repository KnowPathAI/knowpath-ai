import { PageHeader } from '@/components/shared/page-header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDemoState } from '@/lib/demo-state'
import { ProvidersPanel } from '../components/providers-panel'
import { QuotaPanel } from '../components/quota-panel'

export function ProvidersPage() {
  const { state, clear } = useDemoState()
  return (
    <div className="mx-auto grid max-w-[900px] grid-cols-1 gap-6 p-4 sm:p-8">
      <PageHeader
        title="Providers and quota"
        description="Choose which AI models answer questions and how much each workspace may use."
      />
      <Tabs defaultValue="providers">
        <TabsList>
          <TabsTrigger value="providers">Providers</TabsTrigger>
          <TabsTrigger value="quota">Quota</TabsTrigger>
        </TabsList>
        <TabsContent value="providers" className="pt-6">
          <ProvidersPanel demo={state} onRetry={clear} />
        </TabsContent>
        <TabsContent value="quota" className="pt-6">
          <QuotaPanel demo={state} onRetry={clear} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

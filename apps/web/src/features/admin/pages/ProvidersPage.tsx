import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/shared/page-header'
import { useDemoState } from '@/lib/demo-state'
import {
  defaultModelId,
  providerModels,
  providers as seedProviders,
  userQuotas,
  workspaceQuotas,
  type ModelEntry,
  type Provider,
} from '@/mocks/qa-admin'
import { CustomModelDialog } from '../components/custom-model-dialog'
import type { ModelParameters } from '../components/model-parameters'
import { ModelsPanel } from '../components/models-panel'
import { ProviderDialog } from '../components/provider-dialog'
import { ProvidersPanel } from '../components/providers-panel'
import { QuotaPanel } from '../components/quota-panel'

export function ProvidersPage() {
  const { state, clear } = useDemoState()
  const [providers, setProviders] = useState<Provider[]>(seedProviders)
  const [models, setModels] = useState<ModelEntry[]>(providerModels)
  const [defaultId, setDefaultId] = useState(defaultModelId)
  // Saved limits and parameters live here so they survive switching tabs (the panels unmount).
  const [parameters, setParameters] = useState<Record<string, ModelParameters>>({})
  const [workspaceLimits, setWorkspaceLimits] = useState(workspaceQuotas)
  const [userLimits, setUserLimits] = useState(userQuotas)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Provider>()

  return (
    <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-6 p-4 sm:p-8">
      <PageHeader
        title="Models"
        description="Manage your models, API keys and usage limits."
        actions={
          <Button onClick={() => setAdding(true)}>
            <Icon icon={Plus} /> Add custom model
          </Button>
        }
      />
      <Tabs defaultValue="models">
        <TabsList>
          <TabsTrigger value="models">Models</TabsTrigger>
          <TabsTrigger value="keys">API keys</TabsTrigger>
          <TabsTrigger value="quota">Quota</TabsTrigger>
        </TabsList>
        <TabsContent value="models" className="pt-6">
          <ModelsPanel
            demo={state}
            onRetry={clear}
            providers={providers}
            models={models}
            setModels={setModels}
            defaultId={defaultId}
            setDefaultId={setDefaultId}
            onEditProvider={setEditing}
            parameters={parameters}
            setParameters={setParameters}
          />
        </TabsContent>
        <TabsContent value="keys" className="pt-6">
          <div className="mx-auto max-w-[900px]">
            <ProvidersPanel demo={state} onRetry={clear} items={providers} setItems={setProviders} />
          </div>
        </TabsContent>
        <TabsContent value="quota" className="pt-6">
          <div className="mx-auto max-w-[900px]">
            <QuotaPanel
              demo={state}
              onRetry={clear}
              workspaces={workspaceLimits}
              setWorkspaces={setWorkspaceLimits}
              users={userLimits}
              setUsers={setUserLimits}
            />
          </div>
        </TabsContent>
      </Tabs>
      {adding && (
        <CustomModelDialog
          providers={providers}
          existingIds={models.map((m) => m.id)}
          onOpenChange={(open) => !open && setAdding(false)}
          onAdd={(model, modelParameters) => {
            setModels((all) => [...all, model])
            setParameters((all) => ({ ...all, [model.id]: modelParameters }))
            setAdding(false)
          }}
        />
      )}
      {editing && (
        <ProviderDialog
          provider={editing}
          onOpenChange={(open) => !open && setEditing(undefined)}
          onSave={(saved) => {
            setProviders((all) => all.map((p) => (p.id === saved.id ? saved : p)))
            setEditing(undefined)
          }}
        />
      )}
    </div>
  )
}

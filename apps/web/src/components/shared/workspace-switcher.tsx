import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ChevronsUpDown, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { EditDialog } from './common'
import { useDemo, assertWrite } from '@/stores/demo'
import { useT } from '@/i18n'
import { useWorkspaces, type Workspace } from '@/mocks/service'
export function WorkspaceSwitcher() {
  const t = useT(),
    locale = useDemo((s) => s.locale),
    permission = useDemo((s) => s.permission)
  const { wid = 'ml' } = useParams(),
    navigate = useNavigate(),
    client = useQueryClient()
  const { data = [] } = useWorkspaces()
  const [create, setCreate] = useState(false)
  const selected = data.find((w) => w.id === wid) ?? data[0]
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="!min-h-14 w-full justify-between !whitespace-normal text-left">
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-xs text-primary">
                {selected?.initials ?? 'KP'}
              </span>
              <span className="truncate">{selected?.name[locale] ?? t('workspace')}</span>
            </span>
            <ChevronsUpDown size={14} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64">
          <DropdownMenuLabel>{t('workspace')}</DropdownMenuLabel>
          {data.map((w) => (
            <DropdownMenuItem key={w.id} onSelect={() => navigate(`/app/w/${w.id}/overview`)}>
              {w.name[locale]}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={permission === 'Viewer'} onSelect={() => setCreate(true)}>
            <Plus />
            {t('newWorkspace')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <EditDialog
        key={String(create)}
        open={create}
        onOpenChange={setCreate}
        title={t('newWorkspace')}
        value=""
        onSave={(name) => {
          try {
            assertWrite()
            const workspace: Workspace = {
              id: crypto.randomUUID(),
              name: { en: name, vi: name },
              description: { en: '', vi: '' },
              initials: name.slice(0, 2).toUpperCase(),
            }
            client.setQueryData<Workspace[]>(['workspaces'], (old) => [...(old ?? []), workspace])
            navigate(`/app/w/${workspace.id}/overview`)
            toast.success(t('created'))
          } catch {
            toast.error(t('forbidden'))
          }
        }}
      />
    </>
  )
}

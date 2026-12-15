import { useNavigate, useParams } from 'react-router-dom'
import { Files, BookOpen } from 'lucide-react'
import {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command'
import { useDemo } from '@/stores/demo'
import { useT } from '@/i18n'
import { useWorkspace } from '@/mocks/service'
export function GlobalSearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const t = useT(),
    locale = useDemo((s) => s.locale),
    { wid = 'ml' } = useParams(),
    navigate = useNavigate()
  const { data } = useWorkspace(wid)
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title={t('search')} description={t('searchHint')}>
      <Command>
        <CommandInput placeholder={t('search')} />
        <CommandList>
          <CommandEmpty>{t('noResults')}</CommandEmpty>
          <CommandGroup heading={t('wiki')}>
            {data?.wiki.map((p) => (
              <CommandItem
                key={p.id}
                value={p.title[locale]}
                onSelect={() => {
                  navigate(`/app/w/${wid}/wiki/${p.id}`)
                  onOpenChange(false)
                }}
              >
                <BookOpen />
                {p.title[locale]}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading={t('sources')}>
            {data?.sources.map((s) => (
              <CommandItem
                key={s.id}
                value={s.name}
                onSelect={() => {
                  navigate(`/app/w/${wid}/sources?source=${s.id}`)
                  onOpenChange(false)
                }}
              >
                <Files />
                {s.name}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}

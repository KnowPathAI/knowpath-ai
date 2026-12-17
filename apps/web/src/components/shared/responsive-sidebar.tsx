import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Icon } from '@/components/ui/icon'

export function ResponsiveSidebar({ title, children }: { title: string; children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    <>
      <div className="shrink-0 border-b border-border p-2 xl:hidden">
        <Dialog key={pathname}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Icon icon={Menu} /> {title}
            </Button>
          </DialogTrigger>
          <DialogContent title={title} className="max-h-[85dvh] overflow-y-auto">
            <div className="[&>*]:max-w-full">{children}</div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="hidden min-h-0 shrink-0 xl:flex">{children}</div>
    </>
  )
}

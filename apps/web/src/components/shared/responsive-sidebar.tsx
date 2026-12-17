import type { ReactNode } from 'react'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Icon } from '@/components/ui/icon'

export function ResponsiveSidebar({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <div className="shrink-0 border-b border-border p-2 xl:hidden">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Icon icon={Menu} /> {title}
            </Button>
          </DialogTrigger>
          <DialogContent title={title} className="max-h-[85dvh] overflow-y-auto">
            {children}
          </DialogContent>
        </Dialog>
      </div>
      <div className="hidden min-h-0 shrink-0 xl:flex">{children}</div>
    </>
  )
}

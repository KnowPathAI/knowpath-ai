import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { useT } from '@/i18n'
import { AppSidebar } from './app-sidebar'
export function MobileNav({
  open,
  onOpenChange,
  admin = false,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  admin?: boolean
}) {
  const t = useT()
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[280px] p-0">
        <SheetHeader className="sr-only">
          <SheetTitle>{t('openMenu')}</SheetTitle>
          <SheetDescription>{t('session')}</SheetDescription>
        </SheetHeader>
        <AppSidebar admin={admin} onNavigate={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  )
}

import { Film, PanelLeftClose } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { deckSlides } from '@/mocks/account-generation'
import { cn } from 'cn'
import { SlideCanvas } from './SlideCanvas'

// Thumbnail column. A click scrolls to that slide; the collapse button leaves just an icon.
export function SlideRail({
  active,
  open,
  onOpenChange,
  onJump,
}: {
  active: number
  open: boolean
  onOpenChange: (open: boolean) => void
  onJump: (position: number) => void
}) {
  const label = open ? 'Collapse slide list' : 'Show slide list'
  return (
    <div className="grid min-w-0 gap-2 overflow-hidden xl:sticky xl:top-3">
      <Button
        variant="ghost"
        size="sm"
        aria-label={label}
        aria-expanded={open}
        title={label}
        onClick={() => onOpenChange(!open)}
        className="justify-self-start"
      >
        <Icon icon={open ? PanelLeftClose : Film} />
      </Button>
      <div
        className={cn(
          'min-w-0 transition-opacity duration-200 xl:w-[168px]',
          open ? 'opacity-100 delay-100' : 'invisible max-h-0 overflow-hidden opacity-0',
        )}
        aria-hidden={!open}
      >
        <nav
          aria-label="Slides"
          data-scroll-x
          className="flex gap-2 overflow-x-auto p-1 xl:max-h-[calc(100vh-9rem)] xl:flex-col xl:overflow-x-hidden xl:overflow-y-auto"
        >
          {deckSlides.map((slide, position) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => onJump(position)}
              aria-label={`Slide ${position + 1}: ${slide.title}`}
              aria-current={position === active || undefined}
              className="flex w-40 shrink-0 gap-1.5 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40 xl:w-full"
            >
              <span
                className={cn(
                  'w-3 pt-1 text-right text-xs tabular-nums',
                  position === active ? 'font-semibold text-primary' : 'text-muted-foreground',
                )}
              >
                {position + 1}
              </span>
              <span
                aria-hidden
                className={cn(
                  'pointer-events-none block min-w-0 flex-1 overflow-hidden rounded-lg ring-2 ring-offset-1 transition-shadow',
                  position === active ? 'ring-primary' : 'ring-transparent',
                )}
              >
                <SlideCanvas slide={slide} index={position + 1} total={deckSlides.length} hideFooter />
              </span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}

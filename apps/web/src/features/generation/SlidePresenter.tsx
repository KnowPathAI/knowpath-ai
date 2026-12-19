import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { deckSlides } from '@/mocks/account-generation'
import { cn } from 'cn'
import { SlideCanvas } from './SlideCanvas'

const LAST = deckSlides.length - 1

function Frame({ position }: { position: number }) {
  return (
    <SlideCanvas
      slide={deckSlides[position]!}
      index={position + 1}
      total={deckSlides.length}
      hideFooter
      className="rounded-none border-0"
    />
  )
}

// Fullscreen presentation. Arrow keys (and space, page keys) change slide, Esc or the Exit button leaves.
export function SlidePresenter({ start, onClose }: { start: number; onClose: () => void }) {
  const [current, setCurrent] = useState(start)
  // The slide that is sliding out, kept for the length of the transition.
  const [leaving, setLeaving] = useState<{ position: number; dir: 1 | -1 } | null>(null)
  const shown = useRef(start)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (shown.current === current) return
    setLeaving({ position: shown.current, dir: current > shown.current ? 1 : -1 })
    shown.current = current
    const timer = setTimeout(() => setLeaving(null), 380)
    return () => clearTimeout(timer)
  }, [current])

  useEffect(() => {
    // Only a change after the browser really entered fullscreen counts as the person leaving it.
    let entered = false
    const onChange = () => {
      if (document.fullscreenElement) entered = true
      else if (entered) onClose()
    }
    document.addEventListener('fullscreenchange', onChange)
    void root.current?.requestFullscreen?.().catch(() => undefined)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      if (document.fullscreenElement) void document.exitFullscreen()
    }
  }, [onClose])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(event.key)) {
        event.preventDefault()
        setCurrent((n) => Math.min(LAST, n + 1))
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) {
        event.preventDefault()
        setCurrent((n) => Math.max(0, n - 1))
      } else if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      ref={root}
      role="dialog"
      aria-label="Presentation"
      className="group fixed inset-0 z-50 flex items-center justify-center bg-black"
    >
      <div
        className="relative aspect-video w-[min(100vw,calc(100vh*16/9))] overflow-hidden"
        onClick={() => setCurrent((n) => Math.min(LAST, n + 1))}
      >
        {leaving && (
          <div
            key={`out${leaving.position}`}
            className={cn(
              'absolute inset-0 animate-out duration-300 fill-mode-forwards fade-out',
              leaving.dir === 1 ? 'slide-out-to-left-8' : 'slide-out-to-right-8',
            )}
          >
            <Frame position={leaving.position} />
          </div>
        )}
        <div
          key={`in${current}`}
          className={cn(
            'absolute inset-0',
            leaving && 'animate-in duration-300 fill-mode-both fade-in',
            leaving && (leaving.dir === 1 ? 'slide-in-from-right-8' : 'slide-in-from-left-8'),
          )}
        >
          <Frame position={current} />
        </div>
      </div>
      <div className="absolute top-4 right-4 flex items-center gap-3 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
        <span className="rounded-full bg-black/60 px-3 py-1 text-xs text-white tabular-nums">
          {current + 1} / {deckSlides.length}
        </span>
        <Button variant="outline" size="sm" onClick={onClose}>
          <Icon icon={X} /> Exit
        </Button>
      </div>
    </div>
  )
}

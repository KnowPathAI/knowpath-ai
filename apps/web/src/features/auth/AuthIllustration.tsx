import { FileText, GitFork, Presentation, Video, BookOpen, type LucideIcon } from 'lucide-react'
import { Icon } from '@/components/ui/icon'
import { Logo } from '@/components/shared/logo'
import loginBackground from '@/assets/login-bg.avif'

// Positions are percentages of the square stage, so the ring scales with the panel.
const ORBIT: { icon: LucideIcon; label: string; style: React.CSSProperties }[] = [
  { icon: FileText, label: 'PDF', style: { left: '50%', top: '4%' } },
  { icon: Presentation, label: 'Slides', style: { left: '94%', top: '38%' } },
  { icon: Video, label: 'Video', style: { left: '77%', top: '90%' } },
  { icon: BookOpen, label: 'Wiki', style: { left: '23%', top: '90%' } },
  { icon: GitFork, label: 'Graph', style: { left: '6%', top: '38%' } },
]

// The photo is the panel background; the icon ring sits on top of it.
export function AuthIllustration() {
  return (
    <aside className="hidden p-4 lg:flex">
      <div
        className="relative flex w-full flex-col items-center justify-center gap-8 overflow-hidden rounded-3xl bg-slate-900 bg-cover bg-center p-10"
        style={{ backgroundImage: `url(${loginBackground})` }}
      >
        {/* Darkens the photo a little so the white caption stays readable. */}
        <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/10" aria-hidden="true" />
        <div className="relative aspect-square w-full max-w-sm" aria-hidden="true">
          <span className="absolute inset-[12%] rounded-full border border-dashed border-white/50" />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-background/95 px-5 py-4 shadow-card backdrop-blur">
            <Logo className="text-xl" />
          </span>
          {ORBIT.map(({ icon, label, style }) => (
            <span
              key={label}
              title={label}
              style={style}
              className="absolute flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-background/95 text-primary shadow-card backdrop-blur"
            >
              <Icon icon={icon} size="md" />
            </span>
          ))}
        </div>
        <div className="relative space-y-3 text-center text-white">
          <p className="max-w-xs text-base font-medium">Turn your documents into a knowledge base you can ask.</p>
          <div className="flex justify-center gap-1.5" aria-hidden="true">
            <span className="h-1.5 w-5 rounded-full bg-white" />
            <span className="size-1.5 rounded-full bg-white/40" />
            <span className="size-1.5 rounded-full bg-white/40" />
          </div>
        </div>
      </div>
    </aside>
  )
}

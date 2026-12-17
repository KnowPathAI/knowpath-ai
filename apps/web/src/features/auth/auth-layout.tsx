import * as React from 'react'
import { BookOpen, Network, Quote } from 'lucide-react'
import { Icon } from '@/components/ui/icon'
import { Logo } from '@/components/shared/logo'

const POINTS = [
  { icon: BookOpen, text: 'A wiki that writes itself from your documents' },
  { icon: Quote, text: 'Every answer cites the exact page it came from' },
  { icon: Network, text: 'See how concepts connect in one graph' },
]

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
  footer: React.ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-[32px] leading-tight font-bold tracking-tight">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">{subtitle}</p>
          {children}
          <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
        </div>
      </div>
      <aside className="hidden flex-col justify-center gap-6 bg-gradient-to-br from-primary-soft via-surface to-background p-16 lg:flex">
        <h2 className="max-w-md text-4xl leading-tight font-bold tracking-tight">
          Turn your course material into a <span className="text-primary">knowledge base</span> you can ask.
        </h2>
        <ul className="space-y-4">
          {POINTS.map(({ icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm">
              <span className="flex size-9 items-center justify-center rounded-lg bg-background text-primary shadow-card">
                <Icon icon={icon} size="md" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}

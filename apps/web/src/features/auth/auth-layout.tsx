import * as React from 'react'
import { KeyRound, type LucideIcon } from 'lucide-react'
import { Icon } from '@/components/ui/icon'
import { Logo } from '@/components/shared/logo'
import { AuthIllustration } from './AuthIllustration'

export function AuthLayout({
  title,
  subtitle,
  icon = KeyRound,
  children,
  footer,
}: {
  title: string
  subtitle?: string
  icon?: LucideIcon
  children: React.ReactNode
  footer: React.ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex min-w-0 flex-col px-6 py-6 sm:px-10">
        <Logo className="text-base [&>span:first-child]:size-7 [&>span:first-child]:text-xs" />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
          <span className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Icon icon={icon} size="md" />
          </span>
          <h1 className="text-2xl leading-tight font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
        </div>
      </div>
      <AuthIllustration />
    </div>
  )
}

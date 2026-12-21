import * as React from 'react'
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Icon } from './icon'

const alertVariants = cva('flex gap-3 rounded-xl px-4 py-3 text-sm', {
  variants: {
    tone: {
      info: 'bg-primary-soft text-primary',
      success: 'bg-success-soft text-success',
      warning: 'bg-warning-soft text-warning',
      danger: 'bg-danger-soft text-danger',
    },
  },
  defaultVariants: { tone: 'info' },
})

const ICONS = { info: Info, success: CheckCircle2, warning: TriangleAlert, danger: AlertCircle }

export function Alert({
  tone = 'info',
  title,
  children,
  className,
}: VariantProps<typeof alertVariants> & { title?: string; children?: React.ReactNode; className?: string }) {
  return (
    <div role="alert" className={cn(alertVariants({ tone }), className)}>
      <Icon icon={ICONS[tone ?? 'info']} className="mt-0.5" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5', 'text-foreground/80')}>{children}</div>}
      </div>
    </div>
  )
}

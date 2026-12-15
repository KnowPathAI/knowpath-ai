import { type ReactNode } from 'react'
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1>{title}</h1>
        {description && <p className="muted mt-3 max-w-2xl">{description}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </header>
  )
}

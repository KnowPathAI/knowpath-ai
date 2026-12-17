import * as React from 'react'
import { PageHeader } from '@/components/shared/page-header'

export function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 space-y-4">
      <h2 className="border-b border-border pb-2 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function DocPage({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto grid max-w-[1000px] grid-cols-1 gap-8 p-4 sm:p-8">
      <PageHeader title={title} description={description} actions={actions} />
      {children}
    </div>
  )
}

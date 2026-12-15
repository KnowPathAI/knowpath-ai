import { type ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
export function InlineAlert({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="row rounded-lg border border-primary/20 bg-accent/40 px-4 py-3 text-sm text-accent-foreground"
    >
      <AlertCircle size={16} />
      {children}
    </div>
  )
}

import { Link } from 'react-router-dom'
import { Network } from 'lucide-react'
export function Logo() {
  return (
    <Link to="/" className="row !flex-nowrap text-lg font-semibold tracking-tight">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Network size={22} />
      </span>
      <span>
        KnowPath<span className="ml-1 text-primary">AI</span>
      </span>
    </Link>
  )
}

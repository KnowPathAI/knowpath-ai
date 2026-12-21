import { Avatar } from '@/components/ui/avatar'

export function Leaderboard({
  items,
  unit,
}: {
  items: Array<{ name: string; sub?: string; value: number }>
  unit: string
}) {
  const max = Math.max(...items.map((i) => i.value), 1)
  return (
    <ul className="grid gap-3">
      {items.map((i) => (
        <li key={i.name} className="flex items-center gap-3">
          <Avatar name={i.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{i.name}</p>
            <div className="mt-1 h-1.5 rounded-full bg-rail">
              <div className="h-full rounded-full bg-primary" style={{ width: `${(i.value / max) * 100}%` }} />
            </div>
          </div>
          <span className="text-sm font-semibold">
            {i.value} <span className="font-normal text-muted-foreground">{unit}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

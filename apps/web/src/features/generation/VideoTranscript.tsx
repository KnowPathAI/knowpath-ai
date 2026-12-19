import { useState } from 'react'
import { SearchInput } from '@/components/ui/input'
import type { VideoCue } from '@/components/shared/video-player'
import { formatClock } from '@/lib/format-clock'
import { cn } from 'cn'

// Transcript beside the player: the line being played is highlighted, and a click seeks the player to it.
export function VideoTranscript({
  cues,
  time,
  onSeek,
}: {
  cues: VideoCue[]
  time: number
  onSeek: (time: number) => void
}) {
  const [query, setQuery] = useState('')
  const shown = cues.filter((cue) => cue.text.toLowerCase().includes(query.toLowerCase()))
  return (
    <aside aria-label="Transcript" className="grid gap-3 rounded-xl border border-border p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Transcript</h2>
        <span className="text-xs text-muted-foreground">{cues.length} lines</span>
      </div>
      <SearchInput
        aria-label="Search transcript"
        placeholder="Search transcript"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul className="grid max-h-[calc(100vh-16rem)] gap-0.5 overflow-y-auto">
        {shown.map((cue) => {
          const playing = time >= cue.start && time < cue.end
          return (
            <li key={cue.start}>
              <button
                type="button"
                onClick={() => onSeek(cue.start)}
                aria-current={playing || undefined}
                className={cn(
                  'flex w-full gap-3 rounded-lg px-2 py-2 text-left text-sm transition-colors outline-none hover:bg-rail focus-visible:ring-2 focus-visible:ring-primary',
                  playing && 'bg-primary-soft',
                )}
              >
                <span
                  className={cn(
                    'w-9 shrink-0 pt-0.5 text-xs tabular-nums',
                    playing ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  {formatClock(cue.start)}
                </span>
                <span>{cue.text}</span>
              </button>
            </li>
          )
        })}
        {shown.length === 0 && <li className="px-2 py-4 text-sm text-muted-foreground">No line matches.</li>}
      </ul>
    </aside>
  )
}

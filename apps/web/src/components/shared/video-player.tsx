import { useEffect, useState } from 'react'
import { Captions, Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { formatClock } from '@/lib/format-clock'

export type VideoCue = { start: number; end: number; text: string }

// Player area for a generated lecture video. It simulates playback from props, so it works without a media file.
export function VideoPlayer({
  title,
  durationSec,
  cues,
  src,
}: {
  title: string
  durationSec: number
  cues: VideoCue[]
  src?: string
}) {
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [captions, setCaptions] = useState(true)

  useEffect(() => {
    if (!playing || src) return
    const timer = setInterval(() => {
      setTime((current) => {
        if (current + 0.25 >= durationSec) {
          setPlaying(false)
          return durationSec
        }
        return current + 0.25
      })
    }, 250)
    return () => clearInterval(timer)
  }, [playing, durationSec, src])

  if (src) {
    return (
      <video controls className="aspect-video w-full rounded-2xl bg-ink" aria-label={title}>
        <source src={src} type="video/mp4" />
      </video>
    )
  }

  const cue = cues.find((item) => time >= item.start && time < item.end)
  const ended = time >= durationSec

  return (
    <div className="grid min-w-0 gap-3">
      <div
        role="group"
        aria-label={`${title} player`}
        className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-ink text-ink-foreground"
      >
        <div
          className="absolute inset-0 bg-gradient-to-br from-primary/30 via-transparent to-transparent"
          aria-hidden
        />
        <p className="relative max-w-md px-6 text-center text-lg font-semibold sm:text-2xl">{title}</p>
        {!playing && (
          <Button
            type="button"
            variant="soft"
            size="icon"
            className="absolute size-14 rounded-full"
            aria-label={ended ? 'Replay video' : 'Play video'}
            onClick={() => {
              if (ended) setTime(0)
              setPlaying(true)
            }}
          >
            <Icon icon={ended ? RotateCcw : Play} size="lg" />
          </Button>
        )}
        {captions && cue && (
          <p className="absolute inset-x-4 bottom-4 mx-auto w-fit max-w-[90%] rounded-lg bg-ink/80 px-3 py-1.5 text-center text-sm text-ink-foreground">
            {cue.text}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={playing ? 'Pause video' : 'Play video'}
          onClick={() => setPlaying((current) => !current)}
        >
          <Icon icon={playing ? Pause : Play} />
        </Button>
        <span className="w-10 text-xs text-muted-foreground tabular-nums">{formatClock(time)}</span>
        <input
          type="range"
          min={0}
          max={durationSec}
          step={0.25}
          value={time}
          aria-label="Seek"
          onChange={(event) => setTime(Number(event.target.value))}
          className="order-last h-2 w-full min-w-0 cursor-pointer accent-primary sm:order-none sm:w-0 sm:flex-1"
        />
        <span className="w-10 text-xs text-muted-foreground tabular-nums">{formatClock(durationSec)}</span>
        <Button
          type="button"
          variant={captions ? 'soft' : 'ghost'}
          size="icon-sm"
          aria-label="Subtitles"
          aria-pressed={captions}
          onClick={() => setCaptions((current) => !current)}
        >
          <Icon icon={Captions} />
        </Button>
      </div>
    </div>
  )
}

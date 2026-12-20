import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Captions, Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { formatClock } from '@/lib/format-clock'
import { cn } from 'cn'

export type VideoCue = { start: number; end: number; text: string }

// Lets a parent (for example a transcript) move the playhead.
export type VideoPlayerHandle = { seekTo: (time: number, play?: boolean) => void }

// Player area for a generated lecture video. It simulates playback from props, so it works without a media file.
// `onTimeUpdate` reports the playhead; `ref.seekTo` moves it.
export function VideoPlayer({
  title,
  durationSec,
  cues,
  src,
  onTimeUpdate,
  ref,
}: {
  title: string
  durationSec: number
  cues: VideoCue[]
  src?: string
  onTimeUpdate?: (time: number) => void
  ref?: Ref<VideoPlayerHandle>
}) {
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [captions, setCaptions] = useState(true)
  const media = useRef<HTMLVideoElement>(null)
  // Kept in a ref so a new callback on every render does not re-run the effect below.
  const report = useRef(onTimeUpdate)
  useEffect(() => {
    report.current = onTimeUpdate
  })
  useEffect(() => {
    report.current?.(time)
  }, [time])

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

  const seekTo = useCallback(
    (next: number, play = false) => {
      if (src) {
        if (!media.current) return
        media.current.currentTime = next
        if (play) void media.current.play()
        return
      }
      setTime(Math.max(0, Math.min(durationSec, next)))
      if (play) setPlaying(true)
    },
    [src, durationSec],
  )
  useImperativeHandle(ref, () => ({ seekTo }), [seekTo])

  if (src) {
    return (
      <video
        ref={media}
        controls
        className="aspect-video w-full rounded-2xl bg-ink"
        aria-label={title}
        onTimeUpdate={(event) => onTimeUpdate?.(event.currentTarget.currentTime)}
      >
        <source src={src} type="video/mp4" />
      </video>
    )
  }

  const cue = cues.find((item) => time >= item.start && time < item.end)
  const ended = time >= durationSec
  const toggle = () => {
    if (ended) setTime(0)
    setPlaying(!playing || ended)
  }

  return (
    <div className="grid min-w-0 gap-3">
      <div
        role="group"
        aria-label={`${title} player`}
        className="relative flex min-h-56 flex-col overflow-hidden rounded-2xl bg-ink px-6 py-4 text-ink-foreground sm:aspect-video sm:min-h-0"
      >
        <div className="flex flex-1 flex-col items-center justify-center gap-4 sm:gap-5">
          <p
            className={cn(
              'max-w-md text-center text-lg font-semibold transition-opacity sm:text-2xl',
              playing && 'opacity-60',
            )}
          >
            {title}
          </p>
          <Button
            type="button"
            variant="soft"
            size="icon"
            className={cn('size-14 rounded-full', playing && 'invisible')}
            aria-label={ended ? 'Replay video' : 'Play video'}
            onClick={toggle}
          >
            <Icon icon={ended ? RotateCcw : Play} size="lg" />
          </Button>
        </div>
        {/* A normal row under the controls (not absolute), so a subtitle can never sit on top of the Play button. */}
        {captions && (
          <p
            key={cue?.start}
            className="mx-auto min-h-9 w-fit max-w-full animate-in rounded-lg bg-ink-foreground/10 px-3 py-1.5 text-center text-sm duration-200 fade-in"
          >
            {cue?.text}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={playing ? 'Pause video' : 'Play video'}
          onClick={toggle}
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

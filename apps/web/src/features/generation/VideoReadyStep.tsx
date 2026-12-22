import { useRef, useState } from 'react'
import { Check, Download, FileText, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { VideoPlayer, type VideoPlayerHandle } from '@/components/shared/video-player'
import { videoCues, voices } from '@/mocks/account-generation'
import { formatClock } from '@/lib/format-clock'
import { StudioBar } from './StudioBar'
import type { VideoOptions } from './VideoCreateStep'
import { VideoTranscript } from './VideoTranscript'

const DURATION = 45

export function VideoReadyStep({
  title,
  options,
  onRestart,
}: {
  title: string
  options: VideoOptions
  onRestart: () => void
}) {
  const voice = voices.find((item) => item.id === options.voice)
  const player = useRef<VideoPlayerHandle>(null)
  const [time, setTime] = useState(0)
  const cues = options.subtitles ? videoCues : []

  return (
    <div className="mx-auto grid max-w-[1600px] gap-3 p-3 sm:px-4">
      <StudioBar>
        <div className="flex min-w-0 items-center gap-3 border-l border-border pl-4">
          <h1 className="truncate text-base font-semibold">{title}</h1>
          <Badge tone="success" icon={Check}>
            Ready
          </Badge>
          <span className="hidden truncate text-xs text-muted-foreground md:inline">
            {[formatClock(DURATION), 'MP4', voice?.label].filter(Boolean).join(' · ')}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Button variant="ghost" size="sm" aria-label="New video" onClick={onRestart}>
            <Icon icon={RefreshCw} /> <span className="max-md:sr-only">New video</span>
          </Button>
          {options.subtitles && (
            <Button
              variant="outline"
              size="sm"
              aria-label="Download subtitles (.vtt)"
              onClick={() => toast.success('Mock download: lecture.vtt')}
            >
              <Icon icon={FileText} /> <span className="max-md:sr-only">Subtitles</span>
            </Button>
          )}
          <Button size="sm" aria-label="Download MP4" onClick={() => toast.success('Mock download: lecture.mp4')}>
            <Icon icon={Download} /> <span className="max-md:sr-only">Download MP4</span>
          </Button>
        </div>
      </StudioBar>

      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-xl bg-surface p-3 sm:p-6">
          <VideoPlayer ref={player} title={title} durationSec={DURATION} cues={cues} onTimeUpdate={setTime} />
        </div>
        <VideoTranscript cues={videoCues} time={time} onSeek={(start) => player.current?.seekTo(start, true)} />
      </div>
    </div>
  )
}

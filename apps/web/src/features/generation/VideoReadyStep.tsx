import { Download, FileText, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { KeyValue } from '@/components/ui/key-value'
import { PageHeader } from '@/components/shared/page-header'
import { VideoPlayer } from '@/components/shared/video-player'
import { voices, videoCues } from '@/mocks/account-generation'
import type { VideoOptions } from './VideoCreateStep'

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
  return (
    <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-6 p-4 sm:p-8">
      <PageHeader
        title={title}
        description="Your video is ready to play and download."
        actions={
          <>
            <Button variant="ghost" onClick={onRestart}>
              <Icon icon={Plus} /> New video
            </Button>
            <Button onClick={() => toast.success('Mock download: lecture.mp4')}>
              <Icon icon={Download} /> Download MP4
            </Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <VideoPlayer title={title} durationSec={DURATION} cues={options.subtitles ? videoCues : []} />
        <Card className="content-start hover:shadow-none">
          <h2 className="text-sm font-semibold">Details</h2>
          <dl className="mt-2 divide-y divide-border">
            <KeyValue label="Length">0:45 (sample)</KeyValue>
            <KeyValue label="Format">MP4, H.264</KeyValue>
            <KeyValue label="Voice">{voice?.label}</KeyValue>
            <KeyValue label="Subtitles">
              {options.subtitles ? <Badge tone="success">On</Badge> : <Badge tone="neutral">Off</Badge>}
            </KeyValue>
          </dl>
          {options.subtitles && (
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              aria-label="Download subtitles (.vtt)"
              onClick={() => toast.success('Mock download: lecture.vtt')}
            >
              <Icon icon={FileText} /> Subtitles (.vtt)
            </Button>
          )}
        </Card>
      </div>
    </div>
  )
}

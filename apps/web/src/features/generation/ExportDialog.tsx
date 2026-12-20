import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, FileText, Presentation } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Icon } from '@/components/ui/icon'
import { JobProgress } from '@/components/shared/job-progress'
import { jobSteps, useMockJob } from '@/hooks/use-mock-job'

type Format = 'pptx' | 'pdf'
const FORMATS: Array<{ id: Format; label: string; hint: string; file: string; icon: typeof FileText }> = [
  {
    id: 'pptx',
    label: 'PowerPoint (.pptx)',
    hint: 'Editable in PowerPoint, with speaker notes.',
    file: 'deck.pptx',
    icon: Presentation,
  },
  { id: 'pdf', label: 'PDF (.pdf)', hint: 'Fixed layout, good for sharing.', file: 'deck.pdf', icon: FileText },
]

// Mock only: `?state=export-failed` makes the export fail once.
export function ExportDialog({
  open,
  onOpenChange,
  deckTitle,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  deckTitle: string
}) {
  const [params, setParams] = useSearchParams()
  const failing = params.get('state') === 'export-failed'
  const [formats, setFormats] = useState<Format[]>(['pptx', 'pdf'])
  const job = useMockJob(2600, failing ? 60 : undefined)
  const { reset } = job

  useEffect(() => {
    if (!open) reset()
  }, [open, reset])

  const toggle = (id: Format, checked: boolean) =>
    setFormats((current) => (checked ? [...current, id] : current.filter((item) => item !== id)))
  const busy = job.status === 'running'

  return (
    <Dialog open={open} onOpenChange={(next) => (busy ? undefined : onOpenChange(next))}>
      <DialogContent title="Export deck" description={deckTitle} closeDisabled={busy}>
        {job.status === 'idle' ? (
          <div className="grid gap-4">
            <fieldset className="grid gap-2">
              <legend className="sr-only">File formats</legend>
              {FORMATS.map((format) => (
                <label
                  key={format.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 hover:bg-rail has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-soft/40"
                >
                  <Checkbox
                    checked={formats.includes(format.id)}
                    onCheckedChange={(checked) => toggle(format.id, checked === true)}
                    className="mt-0.5"
                  />
                  <span className="min-w-0 text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <Icon icon={format.icon} /> {format.label}
                    </span>
                    <span className="text-muted-foreground">{format.hint}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="flex flex-wrap justify-end gap-2">
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="button" disabled={formats.length === 0} onClick={job.start}>
                Export
              </Button>
            </div>
          </div>
        ) : job.status === 'completed' ? (
          <div className="grid gap-4">
            <ul className="grid gap-2" aria-label="Exported files">
              {FORMATS.filter((format) => formats.includes(format.id)).map((format) => (
                <li
                  key={format.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                >
                  <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                    <Icon icon={format.icon} />
                    <span className="truncate">{format.file}</span>
                  </span>
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => toast.success(`Mock download: ${format.file}`)}
                  >
                    <Icon icon={Download} /> Download
                  </Button>
                </li>
              ))}
            </ul>
            <div className="flex justify-end">
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Done
                </Button>
              </DialogClose>
            </div>
          </div>
        ) : (
          <JobProgress
            title="Exporting deck"
            status={job.status}
            progress={job.progress}
            steps={jobSteps(['Render slides', 'Write files'], job.progress, job.status)}
            error={job.status === 'failed' ? 'The export could not finish. Your deck is safe, try again.' : undefined}
            actions={
              job.status === 'failed' ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (failing)
                      setParams(
                        (current) => {
                          const next = new URLSearchParams(current)
                          next.delete('state')
                          return next
                        },
                        { replace: true },
                      )
                    job.start()
                  }}
                >
                  Try again
                </Button>
              ) : undefined
            }
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

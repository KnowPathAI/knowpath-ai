import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { studySources, type StudyTopic } from '@/mocks/study'

export function StudySource({ topic }: { topic: StudyTopic }) {
  const [open, setOpen] = useState(false)
  const source = studySources[topic]
  return (
    <>
      <Button variant="link" size="sm" className="w-fit justify-self-start px-0" onClick={() => setOpen(true)}>
        Source · {source.title}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={source.title} description={source.section}>
          <p className="text-sm leading-relaxed">{source.excerpt}</p>
          <p className="mt-4 text-xs text-muted-foreground">Sample wiki passage for this practice session.</p>
        </DialogContent>
      </Dialog>
    </>
  )
}

import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Clapperboard, Presentation } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Icon } from '@/components/ui/icon'
import { RadioGroup, RadioItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { useMockState } from '@/hooks/use-mock-state'
import { decks, voices } from '@/mocks/account-generation'

export type VideoOptions = { deckId: string; voice: string; subtitles: boolean }

export function VideoCreateStep({ onGenerate }: { onGenerate: (options: VideoOptions) => void }) {
  const { state, retry } = useMockState()
  const [params] = useSearchParams()
  const [deckId, setDeckId] = useState(params.get('deck') ?? decks[0]!.id)
  const [voice, setVoice] = useState(voices[0]!.id)
  const [speed, setSpeed] = useState('1')
  const [quality, setQuality] = useState('720')
  const [subtitles, setSubtitles] = useState(true)
  const deck = decks.find((item) => item.id === deckId)

  return (
    <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-8 p-4 sm:p-8">
      <PageHeader title="Video lecture" description="Narrate a slide deck with a synthetic voice and subtitles." />

      {state === 'empty' ? (
        <EmptyState
          title="No decks to narrate yet"
          description="Create a slide deck first. A video is built from a deck and its speaker notes."
          action={
            <Button asChild>
              <Link to="/studio">
                <Icon icon={Presentation} /> Create a deck
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-labelledby="pick-deck" className="grid min-w-0 content-start gap-3">
            <h2 id="pick-deck" className="text-lg font-semibold">
              1. Choose a deck
            </h2>
            {state === 'loading' && (
              <div role="status" aria-label="Loading decks" className="grid gap-2">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </div>
            )}
            {state === 'error' && (
              <div className="grid gap-3">
                <Alert tone="danger" title="Could not load your decks">
                  Check your connection and try again.
                </Alert>
                <div>
                  <Button variant="outline" size="sm" onClick={retry}>
                    Try again
                  </Button>
                </div>
              </div>
            )}
            {state === 'ready' && (
              <RadioGroup value={deckId} onValueChange={setDeckId} aria-label="Slide decks">
                {decks.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 hover:bg-rail has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-soft/40"
                  >
                    <RadioItem value={item.id} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{item.title}</span>
                      <span className="block text-xs text-muted-foreground">
                        {item.slides} slides · updated {item.updated}
                      </span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
            )}
          </section>

          <section aria-labelledby="video-options" className="grid content-start gap-4">
            <h2 id="video-options" className="text-lg font-semibold">
              2. Voice and options
            </h2>
            <Card className="grid gap-4 hover:shadow-none">
              {state === 'loading' ? (
                <>
                  <Skeleton className="h-16" />
                  <Skeleton className="h-16" />
                </>
              ) : (
                <>
                  <Field label="Voice">
                    <Select value={voice} onValueChange={setVoice}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {voices.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Speed">
                      <Select value={speed} onValueChange={setSpeed}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0.9">0.9x</SelectItem>
                          <SelectItem value="1">1.0x</SelectItem>
                          <SelectItem value="1.1">1.1x</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="Quality">
                      <Select value={quality} onValueChange={setQuality}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="720">720p</SelectItem>
                          <SelectItem value="1080">1080p</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="subtitles" className="min-w-0 text-sm">
                      <span className="block font-medium">Subtitles</span>
                      <span className="text-muted-foreground">Adds a .vtt file and soft subtitles.</span>
                    </label>
                    <Switch id="subtitles" checked={subtitles} onCheckedChange={setSubtitles} />
                  </div>
                </>
              )}
            </Card>
            {deck && state === 'ready' && (
              <p className="text-sm text-muted-foreground">
                About {Math.ceil(deck.slides * 0.4)} minutes to render, {Math.round(deck.narrationSec / 60)} minutes of
                video.
              </p>
            )}
            <Button
              size="lg"
              disabled={state !== 'ready' || !deck}
              onClick={() => onGenerate({ deckId, voice, subtitles })}
            >
              <Icon icon={Clapperboard} /> Generate video
            </Button>
          </section>
        </div>
      )}
    </div>
  )
}

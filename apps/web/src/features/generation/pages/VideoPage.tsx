import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { decks } from '@/mocks/account-generation'
import { VideoCreateStep, type VideoOptions } from '../VideoCreateStep'
import { VideoGenerateStep } from '../VideoGenerateStep'
import { VideoReadyStep } from '../VideoReadyStep'
import { useScrollTopOnStepChange } from '../use-scroll-top'

type Stage = { name: 'create' } | { name: 'generate'; options: VideoOptions } | { name: 'ready'; options: VideoOptions }

const DEFAULT_OPTIONS: VideoOptions = { deckId: decks[0]!.id, voice: 'vi-hoaimy', subtitles: true }

// Three steps in one route: choose a deck, render, play. `?step=ready` jumps to the player for review.
export function VideoPage() {
  const [params] = useSearchParams()
  const [stage, setStage] = useState<Stage>(
    params.get('step') === 'ready' ? { name: 'ready', options: DEFAULT_OPTIONS } : { name: 'create' },
  )
  const back = useCallback(() => setStage({ name: 'create' }), [])
  useScrollTopOnStepChange(stage.name)
  const titleOf = (options: VideoOptions) => decks.find((deck) => deck.id === options.deckId)?.title ?? 'Video lecture'

  if (stage.name === 'generate') {
    const { options } = stage
    return <VideoGenerateStep options={options} onBack={back} onDone={() => setStage({ name: 'ready', options })} />
  }
  if (stage.name === 'ready') {
    return <VideoReadyStep title={titleOf(stage.options)} options={stage.options} onRestart={back} />
  }
  return <VideoCreateStep onGenerate={(options) => setStage({ name: 'generate', options })} />
}

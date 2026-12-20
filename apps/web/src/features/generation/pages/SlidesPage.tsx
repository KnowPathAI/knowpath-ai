import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlideGenerateStep } from '../SlideGenerateStep'
import { SlideReviewStep } from '../SlideReviewStep'
import { SlideSourceStep, type DeckOptions } from '../SlideSourceStep'
import { useScrollTopOnStepChange } from '../use-scroll-top'

type Stage = { name: 'select' } | { name: 'generate'; options: DeckOptions } | { name: 'review' }

// Three steps in one route: choose pages, generate, review and export. `?step=review` jumps to the review for demos.
export function SlidesPage() {
  const [params] = useSearchParams()
  const [stage, setStage] = useState<Stage>(params.get('step') === 'review' ? { name: 'review' } : { name: 'select' })
  const back = useCallback(() => setStage({ name: 'select' }), [])
  const done = useCallback(() => setStage({ name: 'review' }), [])
  useScrollTopOnStepChange(stage.name)

  if (stage.name === 'generate') {
    return (
      <SlideGenerateStep
        pageCount={stage.options.pageIds.length}
        slideCount={stage.options.slideCount}
        onDone={done}
        onBack={back}
      />
    )
  }
  if (stage.name === 'review') return <SlideReviewStep title="Overfitting and regularization" onRestart={back} />
  return <SlideSourceStep onGenerate={(options) => setStage({ name: 'generate', options })} />
}

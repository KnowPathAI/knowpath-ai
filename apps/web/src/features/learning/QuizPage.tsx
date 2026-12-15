import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Progress } from '@/components/ui/progress'
import {
  PageHeader,
  CitationChip,
  SourcePreviewPanel,
  SplitPane,
  LoadingState,
  ErrorState,
  EmptyState,
} from '@/components/shared/common'
import { useT } from '@/i18n'
import { useDemo, assertWrite } from '@/stores/demo'
import { fixtures, useWorkspace, type Source } from '@/mocks/service'
interface QuizSession {
  index: number
  selected: string
  submitted: boolean
  score: number
  complete: boolean
}
const initial: QuizSession = { index: 0, selected: '', submitted: false, score: 0, complete: false }
export function Component() {
  const t = useT(),
    { wid = 'ml' } = useParams(),
    locale = useDemo((s) => s.locale),
    permission = useDemo((s) => s.permission),
    client = useQueryClient()
  const { data: workspace, isPending, isError, refetch } = useWorkspace(wid)
  const key = ['quiz', wid]
  const { data: session = initial } = useQuery({
    queryKey: key,
    queryFn: async () => ({ ...initial }),
    initialData: initial,
    staleTime: Infinity,
  })
  const [preview, setPreview] = useState<Source | null>(null)
  const questions = fixtures.quiz.filter((q) => q.wid === wid),
    q = questions[session.index],
    source = workspace?.sources.find((s) => s.id === q?.sourceId)
  const update = (patch: Partial<QuizSession>) => {
    assertWrite()
    client.setQueryData<QuizSession>(key, (old) => ({ ...(old ?? initial), ...patch }))
  }
  if (isPending) return <LoadingState />
  if (isError)
    return (
      <div className="page">
        <ErrorState retry={() => void refetch()} />
      </div>
    )
  if (!questions.length)
    return (
      <div className="page">
        <EmptyState />
      </div>
    )
  return (
    <div className="page">
      <PageHeader title={t('quiz')} description={t('quizBody')} />
      <SplitPane panel={preview && <SourcePreviewPanel source={preview} onClose={() => setPreview(null)} />}>
        <div className="panel mx-auto max-w-3xl stack !p-6 md:!p-10">
          <div className="row justify-between">
            <span className="eyebrow">
              {t('questionNumber')} {session.index + 1} / {questions.length}
            </span>
            <span className="muted text-xs">{t('sample')}</span>
          </div>
          <Progress
            value={session.complete ? 100 : (session.index / questions.length) * 100}
            aria-label={t('progress')}
          />
          {session.complete ? (
            <div className="stack items-center py-10 text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-accent text-primary">
                <Check size={32} />
              </span>
              <h2>{t('complete')}</h2>
              <p className="metric">
                {session.score} / {questions.length}
              </p>
              <p className="muted">
                {t('score')} · {t('sample')}
              </p>
              <Button disabled={permission === 'Viewer'} onClick={() => update(initial)}>
                <RotateCcw size={16} />
                {t('restart')}
              </Button>
            </div>
          ) : (
            <>
              <h2 className="mt-3 !text-2xl">{q.question[locale]}</h2>
              <RadioGroup
                value={session.selected}
                onValueChange={(selected) => update({ selected })}
                disabled={session.submitted || permission === 'Viewer'}
                aria-label={q.question[locale]}
                className="gap-3"
              >
                {q.options.map((option, i) => (
                  <label
                    key={i}
                    className={`row cursor-pointer rounded-lg border p-4 ${session.submitted && i === q.correct ? 'border-success bg-success/5' : ''}`}
                  >
                    <RadioGroupItem value={String(i)} />
                    <span>{option[locale]}</span>
                  </label>
                ))}
              </RadioGroup>
              {session.submitted && (
                <div aria-live="polite" className="stack rounded-xl border bg-background p-5">
                  <h3 className={Number(session.selected) === q.correct ? 'text-success' : 'text-warning'}>
                    {t(Number(session.selected) === q.correct ? 'correct' : 'incorrect')}
                  </h3>
                  <p className="muted text-xs">{t('feedback')}</p>
                  <p>{source?.passage.text[locale]}</p>
                  {source && <CitationChip source={source} onClick={() => setPreview(source)} />}
                </div>
              )}
              <div className="row justify-end">
                <Button
                  disabled={(!session.selected && !session.submitted) || permission === 'Viewer'}
                  onClick={() => {
                    if (!session.submitted)
                      update({
                        submitted: true,
                        score: session.score + (Number(session.selected) === q.correct ? 1 : 0),
                      })
                    else if (session.index === questions.length - 1) {
                      update({ complete: true })
                      client.setQueryData(
                        ['learning-records', wid],
                        [
                          {
                            id: crypto.randomUUID(),
                            score: session.score,
                            total: questions.length,
                          },
                        ],
                      )
                    } else update({ index: session.index + 1, selected: '', submitted: false })
                  }}
                >
                  {t(session.submitted ? 'next' : 'check')}
                </Button>
              </div>
            </>
          )}
        </div>
      </SplitPane>
    </div>
  )
}

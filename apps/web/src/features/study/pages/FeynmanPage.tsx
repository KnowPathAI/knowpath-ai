import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Alert } from '@/components/ui/alert'
import { Field } from '@/components/ui/field'
import { Textarea } from '@/components/ui/input'
import { feynmanExample } from '@/mocks/study'
import { StudyPage } from '../StudyPage'
import { StudySource } from '../StudySource'
export function FeynmanPage() {
  const [answer, setAnswer] = useState('')
  const [done, setDone] = useState(false)
  return (
    <StudyPage title="Feynman" description="Explain a concept in your own words.">
      <Card className="grid gap-4">
        <h2 className="font-semibold">{feynmanExample.prompt}</h2>
        <StudySource topic="overfitting" />
        <Field label="Your explanation" htmlFor="explanation">
          <Textarea
            id="explanation"
            rows={6}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value)
              setDone(false)
            }}
          />
        </Field>
        <p className="text-sm text-muted-foreground">
          This mock previews fixed feedback for the sample explanation. Your own text is kept as a draft and is not
          graded.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setAnswer(feynmanExample.answer)
              setDone(false)
            }}
          >
            Use sample explanation
          </Button>
          <Button disabled={!answer.trim()} onClick={() => setDone(true)}>
            View sample feedback
          </Button>
        </div>
      </Card>
      {done && (
        <section aria-label="Feynman feedback" className="grid gap-3">
          <Card>
            <h2 className="font-semibold">Sample explanation being reviewed</h2>
            <p className="mt-2 text-sm leading-relaxed">{feynmanExample.answer}</p>
          </Card>
          {feynmanExample.feedback.map((f) => (
            <Alert
              key={f.label}
              title={f.label + ' · ' + f.title}
              tone={f.label === 'Correct' ? 'success' : f.label === 'Incorrect' ? 'danger' : 'warning'}
            >
              {f.text}
              <StudySource topic="overfitting" />
            </Alert>
          ))}
        </section>
      )}
    </StudyPage>
  )
}

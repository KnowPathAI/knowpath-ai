import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/shared/empty-state'
import { studyFlashcards } from '@/mocks/study'
import { StudyPage } from '../StudyPage'
import { StudySource } from '../StudySource'
import { useStudy } from '../StudySession'
export function FlashcardsPage() {
  const session = useStudy()
  const [flipped, setFlipped] = useState(false)
  const card = studyFlashcards.find((c) => !session.reviewed.includes(c.id))
  return (
    <StudyPage title="Flashcards" description="Recall the answer before revealing it.">
      <p className="text-sm text-muted-foreground">
        {studyFlashcards.length - session.reviewed.length} cards left today
      </p>
      {card ? (
        <Card className="grid gap-6 py-8">
          <p className="text-xs text-muted-foreground">{flipped ? 'Answer' : 'Question'}</p>
          <h2 className="text-xl font-semibold">{flipped ? card.back : card.front}</h2>
          <StudySource topic={card.topic} />
          {flipped ? (
            <div className="flex flex-wrap gap-2">
              {['Again', 'Hard', 'Good', 'Easy'].map((r) => (
                <Button
                  key={r}
                  variant="outline"
                  onClick={() => {
                    session.review(card.id, r)
                    setFlipped(false)
                    toast.success(r === 'Again' ? 'Card kept in today’s queue' : 'Review recorded for this session')
                  }}
                >
                  {r}
                </Button>
              ))}
            </div>
          ) : (
            <Button onClick={() => setFlipped(true)}>Reveal answer</Button>
          )}
        </Card>
      ) : (
        <EmptyState title="All caught up" description="You have reviewed every card in today’s sample queue." />
      )}
    </StudyPage>
  )
}

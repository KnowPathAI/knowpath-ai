import { useState } from 'react'
import { PenLine, Settings } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input, Textarea } from '@/components/ui/input'
import { TagInput } from '@/components/ui/tag-input'
import { EditorColumns } from '@/components/shared/editor-columns'
import { EditorHeader } from '@/components/shared/editor-header'
import { SectionTitle } from '@/components/shared/section-title'

const TIPS = [
  {
    q: 'How to use the queue for prompt chaining',
    a: 'Send several prompts in order; each runs after the previous answer finishes.',
  },
  { q: 'How to mention agents', a: 'Type @ in the message box to hand a step to a specific agent.' },
  {
    q: 'Template variables',
    a: 'Wrap a fill-in part in double braces, for example {{topic}}. You will be asked for it when you run the prompt.',
  },
]

export function PromptEditorPage() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [body, setBody] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [starred, setStarred] = useState(false)
  const [touched, setTouched] = useState(false)
  const titleError = touched && !title.trim() ? 'Title is required.' : undefined
  const bodyError = touched && !body.trim() ? 'Prompt is required.' : undefined

  const save = () => {
    setTouched(true)
    if (title.trim() && body.trim()) toast.success('Prompt added')
  }

  return (
    <div className="flex h-full flex-col">
      <EditorHeader
        title="My Prompt"
        status="Draft"
        starred={starred}
        onStar={() => setStarred((s) => !s)}
        actions={
          <>
            <Button onClick={save}>Add prompt</Button>
            <Button variant="ghost" asChild>
              <Link to="/prompts">Cancel</Link>
            </Button>
          </>
        }
      />
      <EditorColumns
        left={
          <>
            <SectionTitle icon={PenLine}>Prompt Details</SectionTitle>
            <Field label="Title *" htmlFor="title" error={titleError}>
              <Input
                id="title"
                className="h-12"
                placeholder="Prompt title (e.g. 'Domain names inspirations')"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                aria-invalid={!!titleError}
              />
            </Field>
            <Field label="Description" htmlFor="desc" hint="Describe what the prompt does for the user.">
              <Textarea
                id="desc"
                placeholder="E.g. a list of domain names based on topics"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
            <Field
              label="Prompt *"
              htmlFor="body"
              hint="Use {{field 1}} {{field 2}} to mark the fill-in-the-blank parts."
              error={bodyError}
            >
              <Textarea
                id="body"
                className="min-h-[360px]"
                placeholder="Enter your prompt here…"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                aria-invalid={!!bodyError}
              />
            </Field>
          </>
        }
        right={
          <>
            <SectionTitle icon={Settings}>Settings & Tips</SectionTitle>
            <Field label="Tags">
              <TagInput value={tags} onChange={setTags} />
            </Field>
            <div>
              <p className="mb-3 text-sm font-medium">Tips</p>
              <Accordion type="multiple" className="grid gap-3">
                {TIPS.map((t) => (
                  <AccordionItem key={t.q} value={t.q}>
                    <AccordionTrigger>{t.q}</AccordionTrigger>
                    <AccordionContent>{t.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </>
        }
      />
    </div>
  )
}

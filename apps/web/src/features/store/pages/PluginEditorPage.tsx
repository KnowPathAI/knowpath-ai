import { useState } from 'react'
import { BookOpen, Blocks, Check, Upload, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CollapsibleSection } from '@/components/ui/collapsible-section'
import { Field } from '@/components/ui/field'
import { Icon } from '@/components/ui/icon'
import { Input, Textarea } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CodeBlock } from '@/components/shared/code-block'

export function PluginEditorPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('New Plugin')
  const [overview, setOverview] = useState('## New Plugin\n\nDescribe your plugin here')
  const [preview, setPreview] = useState(false)
  const json = JSON.stringify({ name, overview, settings: {} }, null, 2)
  return (
    <div className="flex min-h-full flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <p className="flex items-center gap-2 text-sm">
          <Icon icon={BookOpen} /> Need help creating plugins?{' '}
          <a href="#docs" className="font-medium text-primary underline underline-offset-2">
            Read Developer Documentation
          </a>
        </p>
        <div className="flex gap-2">
          <Button
            variant="soft"
            onClick={() => navigate('/store/plugins')}
            className="bg-rail text-foreground hover:bg-selected"
          >
            <Icon icon={X} /> Cancel
          </Button>
          <Button
            onClick={() => {
              toast.success('Plugin saved')
              navigate('/store/plugins')
            }}
          >
            <Icon icon={Check} /> Save
          </Button>
        </div>
      </header>
      <div className="grid min-h-0 flex-1 gap-8 px-4 pb-6 sm:px-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Tabs defaultValue="ui" className="min-h-0 min-w-0 pr-2">
          <TabsList>
            <TabsTrigger value="ui">Interactive Editor</TabsTrigger>
            <TabsTrigger value="json">JSON Editor</TabsTrigger>
          </TabsList>
          <TabsContent value="ui" className="grid gap-6 pt-6">
            <div className="grid gap-2">
              <p className="text-sm text-muted-foreground">General information</p>
              <CollapsibleSection title="Plugin name & description">
                <Field label="Plugin name * (4 words or less recommended)" htmlFor="pn">
                  <Input
                    id="pn"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-12 border-0 bg-rail"
                  />
                </Field>
                <div className="flex flex-wrap items-end gap-4">
                  <span className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-rail text-muted-foreground">
                    <Icon icon={Blocks} size="md" />
                  </span>
                  <Field label="Icon URL (128x128 recommended)" htmlFor="iu">
                    <Input id="iu" placeholder="https://…" className="h-12 border-0 bg-rail" />
                  </Field>
                  <Button variant="ghost">
                    <Icon icon={Upload} /> Upload image
                  </Button>
                </div>
                <Field
                  label="Overview (Markdown supported)"
                  htmlFor="ov"
                  hint="Describe to the users what your plugin does and how to use it with examples."
                >
                  <Textarea
                    id="ov"
                    value={overview}
                    onChange={(e) => setOverview(e.target.value)}
                    className="min-h-32 border-0 bg-rail"
                  />
                </Field>
              </CollapsibleSection>
            </div>
            <div className="grid gap-2 border-t border-border pt-5">
              <p className="text-sm text-muted-foreground">Settings & authentication</p>
              <CollapsibleSection title="User settings" badge={<Badge>None</Badge>}>
                <p className="text-sm text-muted-foreground">
                  User-specific settings that will be passed to the plugin when it is called. Must be a valid JSON.{' '}
                  <a href="#example" className="font-medium text-primary underline">
                    See example JSON and instruction here.
                  </a>
                </p>
                <Button variant="link" className="justify-self-end">
                  Fill example user settings
                </Button>
              </CollapsibleSection>
            </div>
          </TabsContent>
          <TabsContent value="json" className="pt-6">
            <CodeBlock>{json}</CodeBlock>
          </TabsContent>
        </Tabs>
        <section className="flex min-h-64 min-w-0 flex-col gap-3">
          <h2 className="text-lg font-semibold">Test & preview</h2>
          <div className="flex flex-1 items-center justify-center rounded-2xl bg-rail">
            {preview ? (
              <p className="text-sm text-muted-foreground">Preview of “{name}” would render here.</p>
            ) : (
              <Button variant="ink" size="lg" onClick={() => setPreview(true)}>
                Show plugin preview
              </Button>
            )}
          </div>
        </section>
      </div>
      <Link to="/store/plugins" className="sr-only">
        Back to plugins
      </Link>
    </div>
  )
}

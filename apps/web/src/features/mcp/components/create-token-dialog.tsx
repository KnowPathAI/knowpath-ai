import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ApiKeyRow } from '@/components/shared/api-key-row'
import { expiryOptions, mcpTools, type McpScope } from '@/mocks/qa-admin'

export type NewToken = { id: string; name: string; scope: McpScope; expiry: string; secret: string }

function toolsForScope(scope: McpScope) {
  return mcpTools.filter((tool) => scope === 'read-write' || !tool.write)
}

export function CreateTokenDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (token: NewToken) => void
}) {
  const [name, setName] = useState('')
  const [scope, setScope] = useState<McpScope>('read')
  const [expiry, setExpiry] = useState('30')
  const [error, setError] = useState<string>()
  const [created, setCreated] = useState<NewToken>()

  const submit = () => {
    if (!name.trim()) return setError('Enter a name so you can recognise this token later')
    const token = {
      id: `tk${Date.now()}`,
      name: name.trim(),
      scope,
      expiry,
      secret: `kpa_mcp_live_${Math.random().toString(36).slice(2, 10)}a1f9`,
    }
    setCreated(token)
    onCreate(token)
  }
  const allowed = toolsForScope(scope)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {created ? (
        <DialogContent title="Token created" description="Copy the token now. For your safety it is shown only once.">
          <div className="grid gap-4">
            <ApiKeyRow
              label={created.name}
              value={created.secret}
              scope={created.scope === 'read' ? 'Read only' : 'Read and write'}
              revealOnce
              secretId={created.id}
            />
            <div className="flex justify-end">
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </div>
          </div>
        </DialogContent>
      ) : (
        <DialogContent title="Create MCP token" description="External AI tools use this token to reach your workspace.">
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              submit()
            }}
          >
            <Field label="Name" error={error}>
              <Input
                value={name}
                placeholder="For example: Claude Desktop"
                onChange={(event) => {
                  setName(event.target.value)
                  setError(undefined)
                }}
              />
            </Field>
            <fieldset className="grid gap-2">
              <legend className="mb-1 text-sm font-medium">Access</legend>
              <RadioGroup value={scope} onValueChange={(value) => setScope(value as McpScope)} aria-label="Access">
                <div className="flex items-start gap-3">
                  <RadioItem id="scope-read" value="read" className="mt-0.5" />
                  <Label htmlFor="scope-read" className="grid font-normal">
                    <span className="font-medium">Read only</span>
                    <span className="text-xs text-muted-foreground">Search and read pages, ask questions.</span>
                  </Label>
                </div>
                <div className="flex items-start gap-3">
                  <RadioItem id="scope-rw" value="read-write" className="mt-0.5" />
                  <Label htmlFor="scope-rw" className="grid font-normal">
                    <span className="font-medium">Read and write</span>
                    <span className="text-xs text-muted-foreground">
                      Can also add sources and edit pages. Every edit is saved as a revision.
                    </span>
                  </Label>
                </div>
              </RadioGroup>
            </fieldset>
            <section aria-label="Tools this token can call" className="grid gap-2">
              <p className="text-sm font-medium">This token can call</p>
              <ul className="flex flex-wrap gap-2">
                {allowed.map((tool) => (
                  <li key={tool.name}>
                    <Badge tone={tool.write ? 'warning' : 'neutral'} title={tool.description}>
                      {tool.name}
                    </Badge>
                  </li>
                ))}
              </ul>
            </section>
            <Field label="Expires">
              <Select value={expiry} onValueChange={setExpiry}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {expiryOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Create token</Button>
            </div>
          </form>
        </DialogContent>
      )}
    </Dialog>
  )
}

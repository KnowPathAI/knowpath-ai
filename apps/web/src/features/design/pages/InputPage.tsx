import { ArrowRight, Plus, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field } from '@/components/ui/field'
import { Icon } from '@/components/ui/icon'
import { Input, SearchInput, Textarea } from '@/components/ui/input'
import { RadioGroup, RadioItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { TagInput } from '@/components/ui/tag-input'
import { Block, DocPage } from './Block'

export function InputPage() {
  return (
    <DocPage title="Buttons & forms" description="Everything a user clicks or types into.">
      <Block title="Button">
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            Primary <Icon icon={ArrowRight} />
          </Button>
          <Button variant="ink">Ink</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="link">Link</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Add">
            <Icon icon={Plus} />
          </Button>
          <Button size="icon-sm" variant="outline" aria-label="Settings">
            <Icon icon={Settings} />
          </Button>
        </div>
      </Block>
      <Block title="Text inputs">
        <div className="grid max-w-xl gap-4">
          <SearchInput placeholder="Search…" />
          <Field label="Name" htmlFor="n" hint="Shown to teammates.">
            <Input id="n" defaultValue="Machine Learning" />
          </Field>
          <Field label="Invalid" htmlFor="e" error="This field is required.">
            <Input id="e" aria-invalid />
          </Field>
          <Field label="Description" htmlFor="d">
            <Textarea id="d" placeholder="A short description" />
          </Field>
          <Field label="Tags">
            <TagInput value={['Study']} onChange={() => {}} />
          </Field>
        </div>
      </Block>
      <Block title="Choices">
        <div className="grid max-w-xl gap-4">
          <Field label="Language" htmlFor="demo-language">
            <Select defaultValue="en">
              <SelectTrigger id="demo-language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="vi">Tiếng Việt</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <RadioGroup defaultValue="a" className="grid-flow-col justify-start gap-6">
            {['a', 'b', 'c'].map((v) => (
              <label key={v} className="flex items-center gap-2 text-sm">
                <RadioItem value={v} /> Option {v.toUpperCase()}
              </label>
            ))}
          </RadioGroup>
          <div className="flex gap-6 text-sm">
            <label className="flex items-center gap-2">
              <Checkbox defaultChecked /> Checked
            </label>
            <label className="flex items-center gap-2">
              <Checkbox /> Unchecked
            </label>
            <label className="flex items-center gap-2">
              <Switch defaultChecked /> On
            </label>
            <label className="flex items-center gap-2">
              <Switch /> Off
            </label>
          </div>
        </div>
      </Block>
    </DocPage>
  )
}

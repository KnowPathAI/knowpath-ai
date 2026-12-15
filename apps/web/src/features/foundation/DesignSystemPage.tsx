import { FormExample } from './components/FormExample'
import { useState } from 'react'
import { toast } from 'sonner'
import { LoaderCircle, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription, SheetHeader } from '@/components/ui/sheet'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuItem } from '@/components/ui/dropdown-menu'
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb'
import { Command, CommandInput, CommandList, CommandEmpty, CommandItem } from '@/components/ui/command'
import { Field, FieldLabel, FieldDescription } from '@/components/ui/field'
import {
  PageHeader,
  SectionHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  ConfirmDialog,
  DataTable,
  InlineAlert,
  StatusBadge,
} from '@/components/shared/common'
import { ThemeSwitcher, LanguageSwitcher, Choice } from '@/components/shared/preferences'
import { AnimationPlayer } from '@/components/motion/scroll-scene'
import { useT } from '@/i18n'
export function Component() {
  const t = useT()
  const [confirm, setConfirm] = useState(false),
    [tab, setTab] = useState('components'),
    [choice, setChoice] = useState('light'),
    [checked, setChecked] = useState(false)
  return (
    <main id="main-content" className="landing-wrap stack py-12">
      <PageHeader
        title={t('designSystem')}
        description={t('importHint')}
        actions={
          <>
            <ThemeSwitcher />
            <LanguageSwitcher />
          </>
        }
      />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">KnowPath AI</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{t('designSystem')}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="h-auto flex-wrap">
          {(['components', 'tokens', 'typography', 'motion'] as const).map((k) => (
            <TabsTrigger key={k} value={k}>
              {t(k)}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="components" className="stack pt-6">
          <section className="panel stack">
            <SectionHeader title="Button / Badge / Avatar" />
            <div className="row">
              {(['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const).map((variant) => (
                <Button key={variant} variant={variant} onClick={() => toast.info(t('sample'))}>
                  {variant}
                </Button>
              ))}
              <Button disabled>{t('disabled')}</Button>
              <Button disabled>
                <LoaderCircle className="animate-spin" />
                {t('loading')}
              </Button>
              <Button size="icon" aria-label={t('create')} onClick={() => toast.info(t('sample'))}>
                <Plus />
              </Button>
            </div>
            <div className="row">
              {(['sm', 'default', 'lg'] as const).map((size) => (
                <Button key={size} size={size}>
                  {size}
                </Button>
              ))}
              <Badge>{t('demo')}</Badge>
              <Badge variant="secondary">{t('sample')}</Badge>
              <Badge variant="outline">{t('planned')}</Badge>
              <Avatar>
                <AvatarFallback>KP</AvatarFallback>
              </Avatar>
              {(['PENDING', 'PARSING', 'INDEXED', 'FAILED'] as const).map((status) => (
                <StatusBadge status={status} key={status} />
              ))}
            </div>
          </section>
          <section className="panel stack">
            <SectionHeader title="Form / react-hook-form / zod" />
            <FormExample />
          </section>
          <section className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Input / Field / Textarea</CardTitle>
                <CardDescription>{t('session')}</CardDescription>
              </CardHeader>
              <CardContent className="stack">
                <Field>
                  <FieldLabel htmlFor="ds-input">{t('name')}</FieldLabel>
                  <Input id="ds-input" placeholder={t('workspaceName')} />
                  <FieldDescription>{t('validation')}</FieldDescription>
                </Field>
                <div className="field">
                  <Label htmlFor="ds-error">{t('errorLabel')}</Label>
                  <Input id="ds-error" aria-invalid aria-describedby="ds-error-description" />
                  <p className="text-destructive" id="ds-error-description">
                    {t('validation')}
                  </p>
                </div>
                <Input disabled aria-label={t('disabled')} placeholder={t('disabled')} />
                <label className="field">
                  {t('content')}
                  <Textarea />
                </label>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Checkbox / Radio / Switch / Select</CardTitle>
              </CardHeader>
              <CardContent className="stack">
                <label className="row">
                  <Checkbox checked={checked} onCheckedChange={(v) => setChecked(v === true)} />
                  {t('consent')}
                </label>
                <label className="row">
                  <Switch />
                  {t('enabled')}
                </label>
                <RadioGroup defaultValue="light" aria-label={t('theme')}>
                  {(['light', 'dark', 'system'] as const).map((value) => (
                    <label key={value} className="row">
                      <RadioGroupItem value={value} />
                      {t(value)}
                    </label>
                  ))}
                </RadioGroup>
                <Choice
                  label={t('theme')}
                  value={choice}
                  onChange={setChoice}
                  options={(['light', 'dark', 'system'] as const).map((value) => ({
                    value,
                    label: t(value),
                  }))}
                />
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline">Command / Combobox</Button>
                  </PopoverTrigger>
                  <PopoverContent>
                    <Command>
                      <CommandInput placeholder={t('search')} />
                      <CommandList>
                        <CommandEmpty>{t('noResults')}</CommandEmpty>
                        {(['light', 'dark', 'system'] as const).map((k) => (
                          <CommandItem
                            key={k}
                            onSelect={() => {
                              setChoice(k)
                              toast.info(t(k))
                            }}
                          >
                            {t(k)}
                          </CommandItem>
                        ))}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </CardContent>
            </Card>
          </section>
          <section className="panel stack">
            <SectionHeader title="Dialog / Sheet / Alert / Menu / Tooltip" />
            <div className="row">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t('sample')}</DialogTitle>
                    <DialogDescription>{t('session')}</DialogDescription>
                  </DialogHeader>
                  <Input aria-label={t('name')} />
                </DialogContent>
              </Dialog>
              <Button variant="destructive" onClick={() => setConfirm(true)}>
                AlertDialog
              </Button>
              <ConfirmDialog open={confirm} onOpenChange={setConfirm} onConfirm={() => toast.info(t('sample'))} />
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline">Sheet</Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>{t('openMenu')}</SheetTitle>
                    <SheetDescription>{t('session')}</SheetDescription>
                  </SheetHeader>
                </SheetContent>
              </Sheet>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">DropdownMenu</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onSelect={() => toast.info(t('sample'))}>{t('sample')}</DropdownMenuItem>
                  <DropdownMenuItem disabled>{t('planned')}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline">Tooltip</Button>
                </TooltipTrigger>
                <TooltipContent>{t('sample')}</TooltipContent>
              </Tooltip>
              <Button variant="outline" onClick={() => toast.success(t('sample'))}>
                Toast
              </Button>
            </div>
            <InlineAlert>{t('session')}</InlineAlert>
            <Progress value={65} aria-label={t('progress')} />
            <Separator />
            <Accordion type="single" collapsible>
              <AccordionItem value="one">
                <AccordionTrigger>{t('importHint')}</AccordionTrigger>
                <AccordionContent>
                  <code>import {'{ Button }'} from '@/components/ui/button'</code>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            <ScrollArea className="h-32 rounded-lg border p-4">
              {Array.from({ length: 8 }, (_, i) => (
                <p className="py-1" key={i}>
                  {i + 1}. {t('sample')}
                </p>
              ))}
            </ScrollArea>
          </section>
          <DataTable
            rows={['light', 'dark', 'system']}
            rowKey={(r) => r}
            columns={[
              { title: t('theme'), render: (r) => r },
              { title: t('status'), render: () => t('sample') },
            ]}
          />
          <div className="grid gap-5 lg:grid-cols-3">
            <LoadingState />
            <EmptyState />
            <ErrorState retry={() => toast.info(t('sample'))} />
          </div>
        </TabsContent>
        <TabsContent value="tokens" className="stack pt-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              'background',
              'foreground',
              'primary',
              'primary-foreground',
              'card',
              'muted',
              'muted-foreground',
              'border',
              'accent',
              'accent-foreground',
              'destructive',
              'success',
              'warning',
              'info',
              'chart-1',
              'chart-2',
              'chart-3',
              'chart-4',
              'chart-5',
              'sidebar',
            ].map((token) => (
              <div key={token} className="token-swatch">
                <div className="mb-3 h-20 rounded-md border" style={{ background: `var(--${token})` }} />
                {token}
              </div>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="typography" className="panel stack mt-6">
          <p className="eyebrow">Geist Variable</p>
          <h1 className="hero-title">{t('heroB')}</h1>
          <h1>{t('welcome')}</h1>
          <h2>{t('connectTitle')}</h2>
          <p className="text-base">{t('heroBody')}</p>
          <p className="muted text-xs">4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 · 1.6 line height</p>
        </TabsContent>
        <TabsContent value="motion" className="stack pt-6">
          <SectionHeader title={t('motion')} />
          <AnimationPlayer />
          <InlineAlert>{t('sample')}</InlineAlert>
        </TabsContent>
      </Tabs>
    </main>
  )
}

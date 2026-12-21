import { useState } from 'react'
import { Database, Pencil, Trash2, Users } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { CollapsibleSection } from '@/components/ui/collapsible-section'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Icon } from '@/components/ui/icon'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SidebarNav } from '@/components/shared/sidebar-nav'
import { ResponsiveSidebar } from '@/components/shared/responsive-sidebar'
import { Block, DocPage } from './Block'

export function NavigationPage() {
  const [active, setActive] = useState('/a')
  return (
    <DocPage title="Navigation" description="Moving around and showing or hiding content.">
      <Block title="Tabs">
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">Models</TabsTrigger>
            <TabsTrigger value="b">API keys</TabsTrigger>
            <TabsTrigger value="c">Global settings</TabsTrigger>
          </TabsList>
        </Tabs>
      </Block>
      <Block title="Responsive sidebar">
        <div className="flex flex-col xl:flex-row">
          <ResponsiveSidebar title="Sample navigation">
            <SidebarNav
              activeTo={active}
              onNavigate={setActive}
              groups={[
                {
                  items: [
                    { to: '/a', label: 'Overview', icon: Users },
                    { to: '/b', label: 'Reports', icon: Database },
                  ],
                },
              ]}
            />
          </ResponsiveSidebar>
        </div>
      </Block>
      <Block title="Sidebar nav">
        <div className="w-64 max-w-full rounded-xl border border-border p-3">
          <SidebarNav
            activeTo={active}
            onNavigate={setActive}
            groups={[
              {
                items: [
                  { to: '/a', label: 'Overview', icon: Users },
                  { to: '/b', label: 'Reports', icon: Database },
                ],
              },
            ]}
          />
        </div>
      </Block>
      <Block title="Dropdown menu">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Actions</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem>
              <Icon icon={Pencil} /> Rename
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem danger>
              <Icon icon={Trash2} /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Block>
      <Block title="Accordion">
        <Accordion type="multiple" className="grid max-w-xl gap-3">
          {['How to use the queue', 'How to mention agents', 'Template variables'].map((q) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger>{q}</AccordionTrigger>
              <AccordionContent>Short explanation shown when the row is open.</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Block>
      <Block title="Collapsible section">
        <CollapsibleSection title="Advanced options">
          <p className="text-sm text-muted-foreground">Hidden until opened.</p>
        </CollapsibleSection>
      </Block>
    </DocPage>
  )
}

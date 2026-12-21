import * as React from 'react'
import { Plus } from 'lucide-react'
import { Accordion as AccordionPrimitive } from 'radix-ui'
import { cn } from 'cn'
import { Icon } from './icon'

export const Accordion = AccordionPrimitive.Root

export function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item className={cn('overflow-hidden rounded-xl bg-surface', className)} {...props} />
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header>
      <AccordionPrimitive.Trigger
        className={cn(
          'group flex w-full items-center justify-between px-4 py-4 text-left text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
          className,
        )}
        {...props}
      >
        {children}
        <Icon icon={Plus} className="transition-transform group-data-[state=open]:rotate-45" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

export function AccordionContent({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return <AccordionPrimitive.Content className={cn('px-4 pb-4 text-sm text-muted-foreground', className)} {...props} />
}

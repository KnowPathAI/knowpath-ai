import * as React from 'react'
import { cn } from 'cn'

export function MarkdownReader({ className, ...props }: React.ComponentProps<'article'>) {
  return (
    <article
      className={cn(
        'mx-auto w-full max-w-[720px] text-base leading-[1.7] [&_code]:rounded-md [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[13px] [&_h1]:mb-4 [&_h1]:text-3xl [&_h1]:leading-tight [&_h1]:font-bold [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:border-b [&_h2]:border-border [&_h2]:pb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:my-1 [&_p]:my-3 [&_table]:my-4 [&_table]:w-full [&_table]:text-sm [&_td]:border-b [&_td]:border-border [&_td]:py-2 [&_th]:border-b [&_th]:border-border [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-medium [&_th]:text-muted-foreground [&_ul]:list-disc [&_ul]:pl-6',
        className,
      )}
      {...props}
    />
  )
}

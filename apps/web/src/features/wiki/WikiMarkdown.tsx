import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import { MarkdownReader } from '@/components/shared/markdown-reader'
import { WikiLink } from '@/components/shared/wiki-link'
import { useNavigate } from 'react-router-dom'
import { wikiHref, type WikiDocument } from '@/mocks/wiki'

export function WikiMarkdown({ content, pages }: { content: string; pages: WikiDocument[] }) {
  const navigate = useNavigate()
  // Leave fenced code untouched; raw HTML stays disabled by react-markdown.
  const markdown = content
    .split(/(```[\s\S]*?```|`[^`\n]*`)/g)
    .map((part, index) =>
      index % 2
        ? part
        : part.replace(/\[\[([^\]\n]+)\]\]/g, (_, title: string) => {
            const target = pages.find((page) => page.title.toLowerCase() === title.toLowerCase())
            return `[${title}](#wiki-${target?.id ?? 'missing'})`
          }),
    )
    .join('')
  return (
    <MarkdownReader className="[overflow-wrap:anywhere] [&_.katex-display]:overflow-x-auto [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-surface [&_pre]:p-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-primary [&_blockquote]:rounded-xl [&_blockquote]:bg-surface [&_blockquote]:p-4">
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h1: ({ children }) => <h2>{children}</h2>,
          a: ({ href, children }) =>
            href?.startsWith('#wiki-') ? (
              <WikiLink
                missing={href === '#wiki-missing'}
                onClick={() => {
                  if (href !== '#wiki-missing') navigate(wikiHref('/wiki', href.slice(6)))
                }}
              >
                {children}
                {href === '#wiki-missing' && ' (missing page)'}
              </WikiLink>
            ) : (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            ),
        }}
      >
        {markdown}
      </Markdown>
    </MarkdownReader>
  )
}

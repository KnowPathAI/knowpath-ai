import { cn } from 'cn'

// Sample photos until real cover art exists. The same key always gets the same photo.
const COVERS = [
  { src: '/study/cover-desk.jpg', position: 'object-center' },
  { src: '/study/cover-notes.jpg', position: 'object-center' },
  { src: '/study/cover-writing.jpg', position: 'object-center' },
  { src: '/study/cover-journal.jpg', position: 'object-center' },
  { src: '/study/cover-reading.jpg', position: 'object-top' },
]

function coverFor(key: string) {
  let hash = 0
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return COVERS[hash % COVERS.length]
}

export function CoverImage({
  coverKey,
  className,
  children,
}: {
  coverKey: string
  className?: string
  children?: React.ReactNode
}) {
  const cover = coverFor(coverKey)
  return (
    <div className={cn('relative overflow-hidden bg-rail', className)}>
      <img src={cover.src} alt="" loading="lazy" className={cn('size-full object-cover', cover.position)} />
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/40 to-transparent" />
      {children}
    </div>
  )
}

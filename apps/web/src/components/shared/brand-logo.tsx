import { cn } from 'cn'

// Placeholder logo: a coloured badge with initials. Pass `src` to show a real logo image instead.
export function BrandLogo({
  name,
  initials,
  color,
  src,
  size = 'md',
  className,
}: {
  name: string
  initials: string
  color: string
  src?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const box = size === 'sm' ? 'size-6 text-[10px]' : size === 'lg' ? 'size-12 text-base' : 'size-9 text-xs'
  if (src)
    return (
      <span
        className={cn(
          'inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-white',
          size === 'sm' ? 'p-1' : size === 'lg' ? 'p-2.5' : 'p-2',
          box,
          className,
        )}
      >
        <img src={src} alt={`${name} logo`} className="size-full object-contain" />
      </span>
    )
  return (
    <span
      role="img"
      aria-label={`${name} logo`}
      style={{ background: color }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white',
        box,
        className,
      )}
    >
      {initials}
    </span>
  )
}

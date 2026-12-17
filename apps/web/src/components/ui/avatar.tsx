import { Avatar as AvatarPrimitive } from 'radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

const avatarVariants = cva(
  'relative flex shrink-0 overflow-hidden rounded-full bg-primary-soft text-primary font-semibold',
  {
    variants: { size: { sm: 'size-6 text-[10px]', md: 'size-8 text-xs', lg: 'size-10 text-sm' } },
    defaultVariants: { size: 'md' },
  },
)

export function Avatar({
  name,
  src,
  size,
  className,
}: VariantProps<typeof avatarVariants> & { name: string; src?: string; className?: string }) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <AvatarPrimitive.Root className={cn(avatarVariants({ size }), className)}>
      {src && <AvatarPrimitive.Image src={src} alt={name} className="size-full object-cover" />}
      <AvatarPrimitive.Fallback className="flex size-full items-center justify-center">
        {initials}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}

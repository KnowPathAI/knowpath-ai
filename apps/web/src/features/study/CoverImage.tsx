import { cn } from 'cn'

const COVERS = ['/study/cover-generalization.png', '/study/cover-learning-curve.png', '/study/cover-validation.png']

export function CoverImage({
  coverKey,
  src,
  className,
  children,
}: {
  coverKey: string
  src?: string
  className?: string
  children?: React.ReactNode
}) {
  const index = [...coverKey].reduce((sum, char) => sum + char.charCodeAt(0), 0) % COVERS.length
  return (
    <div className={cn('relative isolate overflow-hidden bg-rail', className)}>
      <img
        src={src ?? COVERS[index]}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
      {children}
    </div>
  )
}

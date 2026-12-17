import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizes = [10, 25, 50],
  disabled = false,
}: {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
  pageSizes?: number[]
  disabled?: boolean
}) {
  const size = Math.max(1, Math.floor(pageSize))
  const count = Math.max(0, total)
  const pages = Math.max(1, Math.ceil(count / size))
  const current = Math.min(pages, Math.max(1, page))
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <p role="status" className="text-muted-foreground">
        {count ? (current - 1) * size + 1 : 0}–{Math.min(current * size, count)} of {count}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {onPageSizeChange && (
          <Select
            value={String(size)}
            onValueChange={(value) => {
              onPageSizeChange(Number(value))
              onPageChange(1)
            }}
            disabled={disabled}
          >
            <SelectTrigger aria-label="Rows per page" className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[...new Set([size, ...pageSizes.filter((n) => n > 0)])].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || current <= 1}
          onClick={() => onPageChange(current - 1)}
        >
          Previous
        </Button>
        <span aria-label={`Page ${current} of ${pages}`}>
          {current} / {pages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || current >= pages}
          onClick={() => onPageChange(current + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  )
}

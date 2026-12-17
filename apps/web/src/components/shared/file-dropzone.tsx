import { useId, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { selectFiles, type FileRejection } from '@/lib/file-selection'

export function FileDropzone({
  onFiles,
  onReject,
  accept,
  maxBytes,
  maxFiles,
  disabled = false,
  label = 'Add files',
  description = 'Choose files or drag them here.',
}: {
  onFiles: (files: File[]) => void
  onReject?: (rejected: FileRejection[]) => void
  accept?: string
  maxBytes?: number
  maxFiles?: number
  disabled?: boolean
  label?: string
  description?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const [dragging, setDragging] = useState(false)
  const [rejected, setRejected] = useState<FileRejection[]>([])
  const receive = (files: File[]) => {
    if (disabled) return
    const result = selectFiles(files, { accept, maxBytes, maxFiles })
    setRejected(result.rejected)
    if (result.accepted.length) onFiles(result.accepted)
    if (result.rejected.length) onReject?.(result.rejected)
  }
  return (
    <div className="grid min-w-0 gap-3">
      <div
        onDragOver={(event) => {
          event.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={(event) => {
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget))
            setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          receive(Array.from(event.dataTransfer.files))
        }}
        className={cn(
          'flex min-w-0 flex-col items-center gap-3 rounded-xl border-2 border-dashed border-border p-6 text-center',
          dragging && 'border-primary bg-primary-soft',
          disabled && 'opacity-50',
        )}
      >
        <Icon icon={Upload} size="lg" />
        <p id={id} className="text-sm text-muted-foreground">
          {description}
        </p>
        <input
          ref={input}
          type="file"
          className="sr-only"
          tabIndex={-1}
          aria-label={label}
          aria-describedby={id}
          accept={accept}
          multiple={maxFiles !== 1}
          disabled={disabled}
          onChange={(event) => {
            receive(Array.from(event.target.files ?? []))
            event.target.value = ''
          }}
        />
        <Button type="button" variant="outline" disabled={disabled} onClick={() => input.current?.click()}>
          {label}
        </Button>
        {(maxBytes !== undefined || maxFiles !== undefined) && (
          <p className="text-xs text-muted-foreground">
            {maxFiles !== undefined && `Up to ${maxFiles} files. `}
            {maxBytes !== undefined &&
              `Up to ${(maxBytes / 1024 / 1024).toLocaleString(undefined, { maximumFractionDigits: 2 })} MB per file.`}
          </p>
        )}
      </div>
      {rejected.length > 0 && (
        <ul role="alert" className="grid gap-1 text-sm text-danger">
          {rejected.map((entry, index) => (
            <li key={index} className="break-words">
              {entry.file.name}: {entry.reason}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

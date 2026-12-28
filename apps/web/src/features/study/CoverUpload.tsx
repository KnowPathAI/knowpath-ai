import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { CoverImage } from './CoverImage'

export function CoverUpload({ value, onChange }: { value?: string; onChange: (value?: string) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const version = useRef(0)
  const load = async (file: File) => {
    const current = ++version.current
    setError('')
    setBusy(true)
    try {
      const bitmap = await createImageBitmap(file)
      const tooLarge = bitmap.width > 8192 || bitmap.height > 8192
      bitmap.close()
      if (tooLarge) throw new Error('Choose an image smaller than 8192 pixels on each side.')
      const reader = new FileReader()
      const data = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('Could not read this image. Try another file.'))
        reader.readAsDataURL(file)
      })
      if (current === version.current) onChange(data)
    } catch (problem) {
      if (current === version.current)
        setError(
          problem instanceof Error && problem.message.startsWith('Choose')
            ? problem.message
            : 'Could not read this image. Choose a valid PNG, JPEG or WebP file.',
        )
    } finally {
      if (current === version.current) setBusy(false)
    }
  }
  return (
    <section aria-label="Path cover" className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium">Cover image</h2>
        {value && (
          <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => onChange(undefined)}>
            Remove cover
          </Button>
        )}
      </div>
      <CoverImage coverKey="new-path" src={value} className="h-40 rounded-xl" />
      <FileDropzone
        label={value ? 'Replace cover' : 'Upload cover'}
        description="Choose a landscape image you have permission to use. PNG, JPEG or WebP."
        accept="image/png,image/jpeg,image/webp"
        maxBytes={5 * 1024 * 1024}
        maxFiles={1}
        disabled={busy}
        onFiles={(files) => void load(files[0])}
      />
      {busy && (
        <p role="status" className="text-sm text-muted-foreground">
          Preparing your cover…
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  )
}

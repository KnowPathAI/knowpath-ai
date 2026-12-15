import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <Select value={value} onValueChange={(value) => onChange(value as T)}>
      <SelectTrigger aria-label={label} className="!h-10 max-w-full bg-card">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

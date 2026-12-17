import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function WorkspaceTopbar({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-border px-3 py-2 sm:px-6">
      <span className="hidden text-sm text-muted-foreground sm:inline">Workspace</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label="Workspace" className="w-full max-w-60">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="personal">Personal workspace</SelectItem>
          <SelectItem value="team">Team workspace</SelectItem>
        </SelectContent>
      </Select>
    </header>
  )
}

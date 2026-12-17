import { OptionPicker, type OptionPickerProps } from './option-picker'

export function Combobox({
  value,
  onChange,
  ...props
}: Omit<OptionPickerProps, 'value' | 'onChange' | 'multiple'> & { value?: string; onChange: (value: string) => void }) {
  return <OptionPicker {...props} value={value ? [value] : []} onChange={(values) => onChange(values[0] ?? '')} />
}

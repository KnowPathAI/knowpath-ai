import { OptionPicker, type OptionPickerProps } from './option-picker'

export function MultiSelect(props: Omit<OptionPickerProps, 'multiple'>) {
  return <OptionPicker {...props} multiple />
}

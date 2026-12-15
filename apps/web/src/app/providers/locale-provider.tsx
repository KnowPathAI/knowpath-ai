import { useEffect, type ReactNode } from 'react'
import { useDemo } from '@/stores/demo'
export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useDemo((s) => s.locale)
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])
  return children
}

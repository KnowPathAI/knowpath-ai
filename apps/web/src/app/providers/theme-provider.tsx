import { useEffect, type ReactNode } from 'react'
import { useDemo } from '@/stores/demo'
export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useDemo((s) => s.theme)
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const update = () =>
      document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'system' && media.matches))
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [theme])
  return children
}

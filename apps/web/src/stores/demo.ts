import { create } from 'zustand'

export type Role = 'Guest' | 'Learner' | 'Admin'
export type Permission = 'Owner' | 'Editor' | 'Viewer'
export type Theme = 'light' | 'dark' | 'system'
export type Locale = 'en' | 'vi'
function preference(key: string, fallback: string) {
  try {
    return localStorage.getItem(`kpa-${key}`) ?? fallback
  } catch {
    return fallback
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(`kpa-${key}`, value)
  } catch {
    /* Private mode can disable storage. */
  }
}
const initialLocale = preference('locale', 'en')
const initialTheme = preference('theme', 'system')
interface DemoState {
  resetVersion: number
  resetSession: () => void
  role: Role
  permission: Permission
  theme: Theme
  locale: Locale
  collapsed: boolean
  setRole: (role: Role) => void
  setPermission: (permission: Permission) => void
  setTheme: (theme: Theme) => void
  setLocale: (locale: Locale) => void
  toggleSidebar: () => void
}
export const useDemo = create<DemoState>((set) => ({
  resetVersion: 0,
  resetSession: () => set((s) => ({ resetVersion: s.resetVersion + 1 })),
  role: 'Guest',
  permission: 'Owner',
  theme: initialTheme === 'dark' || initialTheme === 'light' ? initialTheme : 'system',
  locale: initialLocale === 'vi' ? 'vi' : 'en',
  collapsed: preference('sidebar', 'false') === 'true',
  setRole: (role) => set({ role }),
  setPermission: (permission) => set({ permission }),
  setTheme: (theme) => {
    save('theme', theme)
    set({ theme })
  },
  setLocale: (locale) => {
    save('locale', locale)
    set({ locale })
  },
  toggleSidebar: () =>
    set((s) => {
      save('sidebar', String(!s.collapsed))
      return { collapsed: !s.collapsed }
    }),
}))
export function assertWrite(ownerOnly = false) {
  const s = useDemo.getState()
  if (s.role !== 'Learner' || s.permission === 'Viewer' || (ownerOnly && s.permission !== 'Owner'))
    throw new Error('permission')
}

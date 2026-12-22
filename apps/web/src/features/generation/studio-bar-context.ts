import { createContext } from 'react'

// The element in the Studio frame's fixed top bar that pages render their own title and actions into.
export const StudioBarSlot = createContext<HTMLElement | null>(null)

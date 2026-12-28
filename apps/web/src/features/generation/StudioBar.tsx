import { useContext, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { StudioBarSlot } from './studio-bar-context'

// Renders its children into the fixed top bar of the Studio frame (next to the Slides/Video tabs).
export function StudioBar({ children }: { children: ReactNode }) {
  const slot = useContext(StudioBarSlot)
  return slot ? createPortal(children, slot) : null
}
